/* Nyota music library. Every track here is free for commercial use:
   - Public domain / CC0: no credit needed.
   - CC BY: allowed, but the invitation must credit the artist. Set `credit` and the
     invitation footer shows it automatically. Never remove it.
   Files are compressed AAC (.m4a) copies of the sources below, made with macOS afconvert.
   Adding a track: { id, title, mood, file, for: [type keys] (omit = all types), licence, source, credit? } */
(function () {
  const ROMANTIC = ["wedding", "engagement", "reception", "anniversary", "babyShower"];
  const SACRED = ["wedding", "housewarming", "babyShower", "naamkaran", "mundan", "puja"];

  window.NYOTA_MUSIC = [
    {
      id: "shehnai", title: "Shehnai & Veena", mood: "Indian wedding",
      file: "shehnai.m4a", for: ROMANTIC.concat(SACRED, ["festive"]),
      licence: "CC BY 3.0", credit: "“Veena and Shenai” by Antti Luode (CC BY 3.0)",
      source: "https://commons.wikimedia.org/wiki/File:Veena_And_Shenai_(Antti_Luode).mp3",
    },
    {
      id: "indore", title: "Indore", mood: "Indian, festive",
      file: "indore.m4a", for: ["wedding", "engagement", "reception", "festive", "houseParty", "birthday"],
      licence: "CC BY 3.0", credit: "“Indore” by Kevin MacLeod, incompetech.com (CC BY 3.0)",
      source: "https://commons.wikimedia.org/wiki/File:Indore_(ISRC_USUAN1600041).mp3",
    },
    {
      id: "veena", title: "Veena Devotional", mood: "Peaceful, sacred",
      file: "veena.m4a", for: SACRED,
      licence: "CC0 (public domain)",
      source: "https://commons.wikimedia.org/wiki/File:Pranatarthi_Haram_by_Veena_Raja_Rao_and_Veena_Gopala_Rao.ogg",
    },
    {
      id: "canon", title: "Canon in D (Pachelbel)", mood: "Classic wedding",
      file: "canon.m4a", for: ROMANTIC,
      licence: "Public domain (US Air Force Band recording)",
      source: "https://commons.wikimedia.org/wiki/File:Canon_(2004)_-_Strolling_Strings_-_United_States_Air_Force_Band.mp3",
    },
    {
      id: "bridal", title: "Here Comes the Bride (Wagner)", mood: "Classic wedding, piano",
      file: "bridal.m4a", for: ["wedding", "engagement", "reception"],
      licence: "CC BY 3.0", credit: "“Wagner Bridal Chorus (piano)” by Kevin MacLeod, incompetech.com (CC BY 3.0)",
      source: "https://commons.wikimedia.org/wiki/File:Wagner_Bridal_Chorus_-_piano_(ISRC_USUAN1100022).mp3",
    },
    {
      id: "air", title: "Air on the G String (Bach)", mood: "Elegant strings",
      file: "air.m4a", for: ROMANTIC.concat(["retirement"]),
      licence: "Public domain (US Air Force Band recording)",
      source: "https://commons.wikimedia.org/wiki/File:Air_-_Air_Force_Strings_-_United_States_Air_Force_Band.mp3",
    },
    {
      id: "clair", title: "Clair de Lune (Debussy)", mood: "Dreamy piano",
      file: "clair.m4a", for: ROMANTIC.concat(["retirement", "firstBirthday", "naamkaran"]),
      licence: "Public domain",
      source: "https://commons.wikimedia.org/wiki/File:Clair_de_lune_(Claude_Debussy)_Suite_bergamasque.ogg",
    },
    {
      id: "gymnopedie", title: "Gymnopédie No. 1 (Satie)", mood: "Calm piano",
      file: "gymnopedie.m4a",
      licence: "CC0 (public domain)",
      source: "https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg",
    },
  ];
})();
