# Trái Đất Phục Hưng · playtest 5.1.3

The 195-country playtest covers stages 351–1325. The two polar regions are tracked separately.

## Authored and testable now

- All1–350 legacy stage data, weapons, boss rewards and exact99/999/2000 essence values remain intact.
- Returning from the Black Hole restores the original everyday hunter outfit on Earth. The unlocked astronaut suit and jetpack remain available in cosmic stages; flag hero transformations still return to the everyday outfit when they end.
-195 stable ISO3 campaign records in the supplied order. IDs use351 +5*countryIndex.975 country stages are selectable in the public playtest. The 20 polar stages remain in planning.
- A lazy-loaded world map from Natural Earth geometry and sourced country labels; region/continent filters, country list, search, small-country selection, zoom and separate neutral disputed-zone overlay. Data provenance and licenses live in `assets/earth/SOURCES.md`.
- Real combat content for China351–355, Japan356–360, Korea361–365 and Vietnam376–380:116 ordinary-actor designs across four countries,5–8 enemy roles per stage, detailed articulated sprite art and distinct scenery. Variants change appendages and attack behavior, not just color.
- Each final stage has a real ordinary-enemy prelude. China boss40,000HP; Japan boss40,400HP; Korea boss40,800HP; Vietnam boss42,000HP. Phases100–70%,70–35%,35–0%, four warned attacks and limited three-second physical wards that magic can bypass.
- Violet Return Portal after boss350,12-second isolated cinematic, reduced-motion option; leads to world map and first available stage351.
- National flags only after a true final boss defeat and completed stage. Save proof uses ISO3 and boss ID. Equipping never grants ownership.12-second J transformation with45-second activation-to-activation cooldown; J still controls the jetpack in space. Touch buttons mirror both functions.
- Hoa Mộc Lan: explicitly legendary, original jade fantasy armor, ranged jade arrows. Thánh Gióng: explicitly legendary, iron horse,220px mounted charge in0.35s,40 damage once per target, bamboo protection. Clothing is not presented as a historical reconstruction.

## Balance still under playtest

HP formulas and hero12s/45s are from the prompt. Quotas12/15/18/20/15, caps4/4/5/5/4, ammo100/160, crates40 every4.5s, actor speeds/cooldowns, CHN hero20/.6s, VNM hero40/.8s, hero opening guard2s and dash geometry are provisional configuration. No old reward damage is reduced. Boss duration3–6min remains a balancing target, not a measured claim.

## Honest access rules

Normal mode requires completion of350, then each previous stage. China is the first release slice. Japan and Korea are now authored; North Korea and Mongolia remain planned, so Vietnam is available for review through `?test=all&earth=VNM` until that path is authored. Test links do not overwrite regular saves and do not fabricate permanent flags; defeat a boss to exercise its reward, or use the isolated art/hero room.

The 191 other country campaigns use their workbook stage concepts and combat designs in test-all mode. Each stage has a named visual composition. Scenes reuse drawing techniques and anatomy profiles, while their terrain, silhouettes, lighting, foreground and placement follow the scene direction for that stage. Test victories count only for the session. Dedicated art, flag and hero rewards remain part of the authored campaign workflow. Both polar regions stay unavailable.

## Integration points

`earth-registry` owns stable geography/content IDs and sources; `earth-config` owns authored encounters and trial balance; `earth-save` migrates a separate Earth save. `earth-combat` and `earth-rewards` share existing damage/armor/weapon managers. `earth-renderer` and `earth-transition` paint native Canvas art. `earth-world-map` fetches geometry only on demand. Existing campaign/game/renderer/weapon/input modules use optional hooks, so old tests can load legacy modules alone.

## Remaining roadmap

1. Author and verify the remaining44 Asian campaigns before filling Africa/Europe/Americas/Oceania.
2. Create/verify a unique guardian, hero and accurate flag for each country.
3. Author10 Antarctic and10 Arctic encounters, correct ecosystem separation and seals.
4. Measure endgame encounter lengths with all existing equipment; tune only new provisional values.
5. Broader physical iPhone/Android checks and player review of the new cubic models.
6. Final completion audit across351–1345. Registry generation alone never marks content complete.

## Earth-only weapon buff

At the user’s request, from351 onward in Earth stages, every weapon projectile/melee hit receives+100 base damage before the single-unit Blackening multiplier. This includes axes roll slash, scythe waves, Lightning Orb pulses, Easter Egg forms and weapons used by the Dream Book clone. Non-attacking weapon activations stay non-damaging; summons fromR and flag heroes are not equipment attacks. All ammunition/cooldown/target limits stay unchanged, including Lightning Orb paying actual HP removed. All1–350 stages and all planetary essences (including Moon/Sun palms) retain their authored damage and mechanics. The bonus is derived from the current map and is never written into stored equipment stats.

## Detailed sprite pass

The four authored campaigns use120 isolated actor sprites:116 ordinary actors and4 bosses, plus Japanese and Korean hero sprites. A connected deforming surface drives walking feet, wings, flowing tails, head anticipation and recovery; no rectangular limb cuts. Separate variant sprites retain the different regional silhouettes instead of simply recoloring a family. Sprite loading is per-stage; reduced motion uses a static complete sprite. The native renderer remains a loading/error fallback and owns scenery. Collision dimensions and all AI timings remain in combat, independent of paint. Image generation used the built-in image_gen tool; the saved prompt set is in earth-sprite-prompts.json. Final WebP assets are in assets/sprites/earth-v2.

## Detailed background pass

All20 currently authored stages use unique generated scene plates and3 transparent near-canopy layers. Calibrated source walk planes map to world y438 using uniform scaling; no stretched stone blocks or changed player physics. The ground stays fixed while the distant scene and near foliage use different subtle offsets. Mist, reflections and dust follow scene time, freeze on pause and honor reduced motion. Only current-stage assets load; combat waits for that scene request to settle, with a native scenery fallback on failure.

## Global design workbook

The full195-country workbook is now in data/earth/country-designs.json, generated from individually written five-scene/material/guardian/hero seeds in country-concepts.tsv. It tracks975 planned stages,195 boss/hero concepts and5846 ordinary-actor design records. The test runtime compiles a compact data bundle from this workbook. The standard campaign still uses its authored release gates. A UNESCO DataHub factual metadata snapshot provides source-linked heritage references for173 campaign units; other country-specific research and fauna validation remain pending. No UNESCO descriptive prose or photographs are copied. tests/earth-design-preview.html provides a searchable review room for every country.

## Japan authored slice

Japan356–360 adds31 isolated ordinary-actor sprites,5 backgrounds, one white-crane boss and one fictional Sword Warden hero sprite. The40,400HP crane uses warned swooping movement, a five-feather fan, a2.2s physical ward and three storm lanes leaving a safe lane. It flies at330px and swoops through a smooth vertical arc. Its hero launches40-damage wind blades every0.6s and uses the existing2s opening guard,12s duration and45s cooldown; all trial values are in configuration. Japan flag geometry follows the Cabinet Office3:2 / center-disc /3:5-height specification. Mount Fuji/crane/woodland sources are linked in the registry. The rest of the195-country workbook remains concept/research work, not released playable content.

## Korea authored slice

Korea361–365 now contains25 distinct generated ordinary-actor sprites,5 detailed landscapes, a pine overlay, Moon-Seal White Tiger and the fictional Moon Keeper. The40,800HP guardian changes phases at70% and35% without healing: locked pounce (3HP once), two warned rake zones (2HP),2.5s physical ward with magic bypass, and four moon columns leaving a clear fifth lane (3HP). The hero uses45-damage moon discs every0.65s, costs no ammo, and gains0.75s guard after every four casts, with the existing12s form and45s cooldown. Values outside the original HP/duration formula are provisional playtest configuration. National flag ownership still requires actual boss defeat; normal mode still requires prior stage completion.

All new artwork is stored under assets/sprites/earth-v2 and assets/backgrounds/earth-v2; exact built-in image_gen prompts and dimensions are in docs/korea-art-prompts.json. Foreground walk anchors remain438px.
