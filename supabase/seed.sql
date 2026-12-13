-- ============================================================================
-- ZestReel Seed Data for First Demo
-- ============================================================================

insert into public.hashtags (tag, usage_count, is_trending, is_featured) values
  ('#MumbaiStreetFood', 48200, true, true),
  ('#JaipurDance', 31400, true, true),
  ('#HimalayanRide', 27900, true, false),
  ('#CreatorSetup', 19300, true, false),
  ('#DesiBeats', 64100, true, true),
  ('#TravelIndia', 53000, false, false)
on conflict (tag) do nothing;

insert into public.gifts (name, name_hi, icon_key, coin_cost, creator_payout_inr, is_active) values
  ('Chai Cup', 'चाय कप', 'coffee', 10, 4.50, true),
  ('Marigold Garland', 'गेंदे की माला', 'flower', 50, 22.50, true),
  ('Golden Tabla', 'सुनहरा तबला', 'music', 150, 67.50, true),
  ('Rocket Boost', 'रॉकेट बूस्ट', 'rocket', 500, 225.00, true)
on conflict do nothing;
