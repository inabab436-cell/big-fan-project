-- Fanly artistic twin: saved quiz profiles, real compatibility and a stored first message.
-- Run after db/fanly_chat.sql. The browser cannot call these tables or functions.
begin;

create table if not exists public.twin_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  artist_id text not null check (artist_id ~ '^[a-z]{2,24}$'),
  answers jsonb not null,
  heart integer not null check (heart between 0 and 100),
  word integer not null check (word between 0 and 100),
  nostalgia integer not null check (nostalgia between 0 and 100),
  alone integer not null check (alone between 0 and 100),
  matched_chat_id uuid references public.chats (id) on delete set null,
  matched_user_id uuid references auth.users (id) on delete set null,
  compatibility integer check (compatibility between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists twin_profiles_artist_idx on public.twin_profiles (artist_id, updated_at);
grant all on public.twin_profiles to service_role;
alter table public.twin_profiles enable row level security;
revoke all on public.twin_profiles from public, anon, authenticated;

create or replace function public.fanly_twin_submit(
  p_uid uuid,
  p_artist_id text,
  p_answers jsonb,
  p_heart integer,
  p_word integer,
  p_nostalgia integer,
  p_alone integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.twin_profiles;
  v_peer public.twin_profiles;
  v_chat uuid;
  v_peer_alias integer;
  v_compatibility integer;
  v_message public.messages;
begin
  if p_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_artist_id is null or p_artist_id !~ '^[a-z]{2,24}$'
     or p_answers is null or jsonb_typeof(p_answers) <> 'array'
     or jsonb_array_length(p_answers) <> 10
     or p_heart not between 0 and 100 or p_word not between 0 and 100
     or p_nostalgia not between 0 and 100 or p_alone not between 0 and 100 then
    raise exception 'invalid_twin_input' using errcode = '22023';
  end if;

  -- A submission is one atomic operation: no two fans can claim the same new chat.
  perform pg_advisory_xact_lock(hashtext('fanly_twin'));
  select * into v_me from public.twin_profiles p where p.user_id = p_uid for update;

  -- Re-opening a completed result is idempotent: do not send the message twice.
  if found and v_me.artist_id = p_artist_id and v_me.matched_chat_id is not null then
    select * into v_peer from public.twin_profiles p where p.user_id = v_me.matched_user_id;
    select m.alias_no into v_peer_alias
    from public.chat_members m
    where m.chat_id = v_me.matched_chat_id and m.user_id = v_me.matched_user_id;
    return jsonb_build_object(
      'artistId', v_me.artist_id,
      'scores', jsonb_build_object('heart', v_me.heart, 'word', v_me.word, 'nostalgia', v_me.nostalgia, 'alone', v_me.alone),
      'compatibility', v_me.compatibility,
      'chatId', v_me.matched_chat_id,
      'peerAlias', v_peer_alias,
      'peerScores', case when v_peer.user_id is null then null else jsonb_build_object(
        'heart', v_peer.heart, 'word', v_peer.word, 'nostalgia', v_peer.nostalgia, 'alone', v_peer.alone
      ) end
    );
  end if;

  insert into public.twin_profiles (user_id, artist_id, answers, heart, word, nostalgia, alone)
  values (p_uid, p_artist_id, p_answers, p_heart, p_word, p_nostalgia, p_alone)
  on conflict (user_id) do update set
    artist_id = excluded.artist_id,
    answers = excluded.answers,
    heart = excluded.heart,
    word = excluded.word,
    nostalgia = excluded.nostalgia,
    alone = excluded.alone,
    matched_chat_id = null,
    matched_user_id = null,
    compatibility = null,
    updated_at = now();

  select * into v_peer
  from public.twin_profiles p
  where p.artist_id = p_artist_id
    and p.user_id <> p_uid
    and not exists (
      select 1 from public.blocks b
      where (b.blocker_id = p_uid and b.blocked_id = p.user_id)
         or (b.blocker_id = p.user_id and b.blocked_id = p_uid)
    )
  order by (abs(p.heart - p_heart) + abs(p.word - p_word)
           + abs(p.nostalgia - p_nostalgia) + abs(p.alone - p_alone)) asc,
           p.updated_at asc, p.user_id asc
  limit 1;

  if not found then
    return jsonb_build_object(
      'artistId', p_artist_id,
      'scores', jsonb_build_object('heart', p_heart, 'word', p_word, 'nostalgia', p_nostalgia, 'alone', p_alone),
      'compatibility', null, 'chatId', null, 'peerAlias', null, 'peerScores', null
    );
  end if;

  v_compatibility := round(100 - (
    abs(v_peer.heart - p_heart) + abs(v_peer.word - p_word)
    + abs(v_peer.nostalgia - p_nostalgia) + abs(v_peer.alone - p_alone)
  ) / 4.0)::integer;

  -- Reuse a chat if these fans already have one for this artist.
  select c.id into v_chat
  from public.chats c
  join public.chat_members me on me.chat_id = c.id and me.user_id = p_uid
  join public.chat_members peer on peer.chat_id = c.id and peer.user_id = v_peer.user_id
  where c.artist_id = p_artist_id
  order by c.created_at
  limit 1;

  if v_chat is null then
    insert into public.chats (artist_id) values (p_artist_id) returning id into v_chat;
    insert into public.chat_members (chat_id, user_id, alias_no) values
      (v_chat, p_uid, 100 + floor(random() * 900)::int),
      (v_chat, v_peer.user_id, 100 + floor(random() * 900)::int);
  end if;
  select m.alias_no into v_peer_alias
  from public.chat_members m
  where m.chat_id = v_chat and m.user_id = v_peer.user_id;

  -- This is a stored message, not a live-only notification: an offline fan gets it later.
  insert into public.messages (chat_id, sender_id, body)
  values (v_chat, p_uid, format('وجدنا أننا متوافقان فنيًا بنسبة %s%% 🩷', v_compatibility))
  returning * into v_message;
  update public.chats c set last_message_at = v_message.created_at where c.id = v_chat;
  begin
    perform realtime.send(to_jsonb(v_message), 'message', 'fanly:' || v_peer.user_id::text, true);
    perform realtime.send(to_jsonb(v_message), 'message', 'fanly:' || p_uid::text, true);
  exception when others then
    null;
  end;

  update public.twin_profiles p
  set matched_chat_id = v_chat, matched_user_id = v_peer.user_id, compatibility = v_compatibility, updated_at = now()
  where p.user_id = p_uid;
  -- If the other fan was waiting for a result, their next visit sees this same match.
  update public.twin_profiles p
  set matched_chat_id = v_chat, matched_user_id = p_uid, compatibility = v_compatibility, updated_at = now()
  where p.user_id = v_peer.user_id and p.artist_id = p_artist_id and p.matched_chat_id is null;

  return jsonb_build_object(
    'artistId', p_artist_id,
    'scores', jsonb_build_object('heart', p_heart, 'word', p_word, 'nostalgia', p_nostalgia, 'alone', p_alone),
    'compatibility', v_compatibility,
    'chatId', v_chat,
    'peerAlias', v_peer_alias,
    'peerScores', jsonb_build_object(
      'heart', v_peer.heart, 'word', v_peer.word, 'nostalgia', v_peer.nostalgia, 'alone', v_peer.alone
    )
  );
end;
$$;

create or replace function public.fanly_twin_result(p_uid uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me public.twin_profiles;
  v_peer public.twin_profiles;
  v_peer_alias integer;
begin
  if p_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  select * into v_me from public.twin_profiles p where p.user_id = p_uid;
  if not found then return null; end if;

  -- The first fan may have completed the quiz before anyone else was available.
  if v_me.matched_chat_id is null then
    select * into v_peer
    from public.twin_profiles p
    where p.matched_user_id = p_uid and p.matched_chat_id is not null and p.artist_id = v_me.artist_id
    order by p.updated_at desc
    limit 1;
    if found then
      update public.twin_profiles p
      set matched_chat_id = v_peer.matched_chat_id, matched_user_id = v_peer.user_id,
          compatibility = v_peer.compatibility, updated_at = now()
      where p.user_id = p_uid;
      v_me.matched_chat_id := v_peer.matched_chat_id;
      v_me.matched_user_id := v_peer.user_id;
      v_me.compatibility := v_peer.compatibility;
    end if;
  end if;

  if v_me.matched_chat_id is not null then
    select * into v_peer from public.twin_profiles p where p.user_id = v_me.matched_user_id;
    select m.alias_no into v_peer_alias
    from public.chat_members m
    where m.chat_id = v_me.matched_chat_id and m.user_id = v_me.matched_user_id;
  end if;

  return jsonb_build_object(
    'artistId', v_me.artist_id,
    'scores', jsonb_build_object('heart', v_me.heart, 'word', v_me.word, 'nostalgia', v_me.nostalgia, 'alone', v_me.alone),
    'compatibility', v_me.compatibility,
    'chatId', v_me.matched_chat_id,
    'peerAlias', v_peer_alias,
    'peerScores', case when v_peer.user_id is null then null else jsonb_build_object(
      'heart', v_peer.heart, 'word', v_peer.word, 'nostalgia', v_peer.nostalgia, 'alone', v_peer.alone
    ) end
  );
end;
$$;

revoke all on function public.fanly_twin_submit(uuid, text, jsonb, integer, integer, integer, integer),
  public.fanly_twin_result(uuid) from public, anon, authenticated;
grant execute on function public.fanly_twin_submit(uuid, text, jsonb, integer, integer, integer, integer),
  public.fanly_twin_result(uuid) to service_role;

commit;
