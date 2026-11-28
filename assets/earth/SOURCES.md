# Earth Chronicles · Source register

This first authored slice contains China351–355 and Vietnam376–380. The remaining193country campaigns and both polar regions are reserved/planned content; their IDs do not imply finished levels, monsters, bosses or heroes.

## Geography and stable identifiers

- Country order and continent/subregion grouping: the supplied Earth Chronicles design document.193UN Member States plus the Holy See and the State of Palestine form195base campaign units. The campaign grouping is a gameplay ordering, not a jurisdictional judgment.
- Stable ISO identifiers: [UN M49](https://unstats.un.org/unsd/methodology/m49/overview). [UN scope reference](https://www.un.org/en/model-united-nations/un-glance).
- Geometry: [Natural Earth Admin0 countries1:10m v5.1.1](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/), downloaded from the [creator-maintained GeoJSON repository](https://github.com/nvkelso/natural-earth-vector/tree/master/geojson). [Public-domain terms](https://www.naturalearthdata.com/about/).
- Disputed areas: [Natural Earth separate disputed-area layer](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-breakaway-disputed-areas/). Render its polygons neutrally with dashed borders above all victory fills. It is deliberately stored as `disputedAreas`, not merged into national polygons or rewards.
- [Natural Earth boundary policy](https://www.naturalearthdata.com/about/disputed-boundaries-policy/): default geometry depicts de-facto control. It is a source representation, not a determination of sovereignty. Small-area label coordinates come from the same dataset; no estimated borders were drawn.
- Processing: derive a display LOD using Douglas–Peucker tolerance 0.015 degrees, retaining existing source vertices only, closed rings and islands; coordinates rounded to 5 decimal places. Retain 258 source administrative features separately from 195 campaign IDs. Non-campaign areas keep `countryId:null`. Antarctic and Arctic rewards are fictional seals, never national flags.

## Flag assets

Only `CHN.svg` and `VNM.svg` are shipped and enabled in this authored slice. Original-aspect SVGs are taken from [hampusborgos/country-flags](https://github.com/hampusborgos/country-flags), whose project declares public-domain flag assets. Keep upstream source/version provenance when updating. Render with `object-fit:contain`; do not crop to4:3, recolor, distort or add symbols. Other195registry entries do not claim reviewed flag assets.

- China: [Government Protocol Division official specification](https://www.protocol.gov.hk/en/flags-emblems-anthem.html).3:2red rectangle, one large/four small yellow five-pointed stars; small stars each point towards the large star.
- Vietnam: [Government national flag description](https://vietnam.gov.vn/national-flag-emblem-anthem-declaration-of-independence-68960).3:2red rectangle and centered five-pointed golden star.

## Cultural and ecological references

References verify inspiration and classification. All game monsters, protective guardians, block artwork, animations and combat powers are original fantasy interpretations. No reference photo is bundled and no real sacred site or community is portrayed as an enemy.

- **UNESCO · Sichuan Giant Panda Sanctuaries**: [CHN_PANDA_UNESCO](https://whc.unesco.org/en/list/1213). Panda, bamboo and mountain habitat inspiration; game guardian is fictional.
- **UNESCO · Wulingyuan Scenic and Historic Interest Area**: [CHN_WULINGYUAN_UNESCO](https://whc.unesco.org/en/list/640/). Stone pillars, gorges, mist, streams and natural bridges; original block-art scenery.
- **The Multiple Layers of Mulan’s Legend in Chinese Classical Literature**: [CHN_MULAN_STUDY](https://doi.org/10.1080/02549948.2024.2414635). Legendary literary classification; original fantasy armor, not a claim of historical reconstruction or a film adaptation.
- **Government Protocol Division · Specifications for the National Flag**: [CHN_FLAG_SPEC](https://www.protocol.gov.hk/en/flags-emblems-anthem.html). 3:2 red flag; one large and four small yellow stars. Original vector geometry checked against construction specifications.
- **UNESCO · Trang An Landscape Complex**: [VNM_TRANG_AN_UNESCO](https://whc.unesco.org/en/list/1438). Karst towers, waterways and rice-paddy landscape inspiration.
- **UNESCO · Gióng festival of Phù Đổng and Sóc temples**: [VNM_GIONG_UNESCO](https://ich.unesco.org/en/RL/giong-festival-of-phu-djong-and-soc-temples-00443). Legendary hero, horse and bamboo inspiration; original fantasy interpretation.
- **Vietnam National Museum of History · Collection of Dong Son bronze drums**: [VNM_DONG_SON_MUSEUM](https://baotanglichsu.vn/en/Articles/1556/35784/collection-of-dong-son-bronze-drums-c-2-500-2-000-bp.html). Geometric bands and bird motifs as inspiration; game objects are fictional guardians, not destructible real artifacts.
- **Vietnam Government · National flag**: [VNM_FLAG_SPEC](https://vietnam.gov.vn/national-flag-emblem-anthem-declaration-of-independence-68960). 3:2 red rectangle with a centered five-pointed golden star.

Panda guardian is not described as an officially designated national animal. Golden Buffalo is an agricultural fantasy guardian, not a claim of official national-animal status. Mulan and Thánh Gióng are explicitly legendary adaptations; costumes are not presented as precise historical reconstruction. No film designs are used.

Japan playtest: flag geometry follows https://www.cao.go.jp/en/flag_anthem (3:2 field, centered deep-red disc, diameter3/5 of height). Crane morphology: https://www.japan.travel/en/spot/1868/. Mountain landscape: https://whc.unesco.org/en/list/1418/. Woodland and macaque reference: https://whc.unesco.org/en/list/663/. The Sword Warden and White Crane Wind Guardian are fictional. No real sacred monument or cultural community is an enemy.

KOR flag: hampusborgos/country-flags, svg/kr.svg (upstream public-domain flag collection); geometry compared with MOIS Taegeukgi guidance: https://www.mois.go.kr/eng/sub/a03/nationalSymbol/screen.do . Korea mountain/estuary landscape research: Korea Tourism Organization Seoraksan and UNESCO Getbol. All new guardian creatures and Moon Keeper are fictional.
