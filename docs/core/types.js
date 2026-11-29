/* Nyota invite types. Adding a new type = adding one entry here.
   people:      the named hosts/honourees (fields: name, fullName, parents, grandparents)
   extras:      extra fields for this type (required: true = must be filled)
   headline:    names shown big on the invite (array → joined with "&")
   sub:         optional line under the names
   events:      true = sender can add/remove functions
   sides:       true = events can be tagged bride/groom side
   petals:      true = falling flower petals (sender can turn them off)
   defaultMusic: library track pre-selected in the builder
   dhol:        show the animated dhol player section
   joiner:      word between the two names (default "&")
   dayTitle:    heading over the date rings (default "The Big Day")                         */
(function () {
  const ord = (n) => { n = +n; const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  const nm = (d, k) => (d.people && d.people[k] && d.people[k].name) || "";
  const ex = (d, k) => (d.extras && d.extras[k]) || "";
  const couple = [
    { key: "bride", label: "Bride", relation: "Daughter of" },
    { key: "groom", label: "Groom", relation: "Son of" },
  ];
  const fam = ["name", "fullName", "parents", "grandparents"];

  window.NYOTA_THEMES = {
    maharani: { label: "Maharani", desc: "Umbrellas, marigolds & dholaks", swatch: ["#7a1f2e", "#f0a04b", "#f9e2ae"] },
    confetti: { label: "Confetti", desc: "Bright party colours",  swatch: ["#3b1e6b", "#ff4f8b", "#fff7fb"] },
    bubbles:  { label: "Bubbles",  desc: "Soft baby pastels",     swatch: ["#3f6fb0", "#ffb38a", "#f4f9ff"] },
    neelam:   { label: "Neelam",   desc: "Navy florals, diyas & couple", swatch: ["#1d2f5e", "#c99a3e", "#f2b8c2"] },
    gulmahal: { label: "Gulmahal", desc: "Blush palace, lotuses & couple", swatch: ["#ecbdb7", "#7c9f7f", "#8f3d50"] },
    taj:      { label: "Taj",      desc: "Blue & gold balloons, crown & cake", swatch: ["#2c568f", "#d9b25a", "#fdf6ee"] },
    teddy:    { label: "Teddy",    desc: "My 1st Birthday — teddy & clouds",   swatch: ["#6f9fd8", "#d9a83a", "#f6f9fd"] },
    mamta:    { label: "Mamta",    desc: "Ganesha, roses & the parents-to-be", swatch: ["#8c1d2a", "#c99a3e", "#fdf3ec"] },
    deepotsav: { label: "Deepotsav", desc: "Diwali lanterns, lights & rangoli", swatch: ["#7e1a2a", "#d4a94e", "#f6d9b8"] },
    gopal:    { label: "Gopal",    desc: "Baby Krishna, peacock feathers & teddy", swatch: ["#2f7a3a", "#a11d1d", "#fbf8ef"] },
    dwar:     { label: "Dwar",     desc: "Open door, lanterns, flowers & rangoli", swatch: ["#7e1a2a", "#c99a3e", "#f6e2cc"] },
  };

  window.NYOTA_TYPES = {
    wedding: {
      dhol: true,
      joiner: "weds",
      dayTitle: "The Wedding Day",
      petals: true, defaultMusic: "shehnai",
      label: "Wedding", icon: "wedding", desc: "All your functions — Haldi to Reception — in one invite",
      theme: "neelam", themes: ["neelam", "gulmahal", "maharani"],
      people: couple, personFields: fam,
      headline: (d) => [nm(d, "bride"), nm(d, "groom")],
      cover: "You are cordially invited",
      tagline: "Together with our families\nwe joyfully invite you to celebrate our wedding and seek your blessings",
      blessing: "॥ श्री गणेशाय नमः ॥",
      calTitle: (h) => `Wedding of ${h}`,
      events: true, sides: true, eventsTitle: "Wedding Celebrations",
      quickAdd: ["Haldi", "Mehndi", "Sangeet", "Cocktail Night", "Tilak", "Baraat", "Phere", "Reception"],
      defaultTime: "19:00",
      sample: {
        people: { bride: { name: "Pooja", parents: "Mr. Rajesh & Mrs. Meera Sharma" }, groom: { name: "Vihaan", parents: "Mr. Suresh & Mrs. Sunita Yadav" } },
        events: [
          { name: "Haldi", day: -2, time: "11:00", side: "both" },
          { name: "Mehndi", day: -2, time: "17:00", side: "both" },
          { name: "Sangeet", day: -1, time: "19:30", side: "both" },
          { name: "Wedding", day: 0, time: "19:00", side: "both" },
        ],
        hashtag: "#PoojaWedsVihaan",
      },
    },

    engagement: {
      dhol: true,
      joiner: "weds",
      dayTitle: "The Engagement Day",
      petals: true, defaultMusic: "canon",
      label: "Engagement", icon: "ring", desc: "Ring ceremony, Roka or Sagai",
      theme: "gulmahal", themes: ["gulmahal", "neelam", "maharani"],
      people: couple, personFields: fam,
      headline: (d) => [nm(d, "bride"), nm(d, "groom")],
      sub: () => "are getting engaged",
      cover: "Save the date",
      tagline: "Together with their families, joyfully invite you to the engagement ceremony of",
      blessing: "॥ श्री गणेशाय नमः ॥",
      calTitle: (h) => `Engagement of ${h}`,
      defaultTime: "18:00",
      sample: { people: { bride: { name: "Pooja" }, groom: { name: "Vihaan" } } },
    },

    reception: {
      dhol: true,
      joiner: "weds",
      dayTitle: "The Reception",
      petals: true, defaultMusic: "air",
      label: "Reception", icon: "reception", desc: "A standalone wedding reception invite",
      theme: "gulmahal", themes: ["gulmahal", "neelam", "maharani"],
      people: couple, personFields: fam,
      headline: (d) => [nm(d, "bride"), nm(d, "groom")],
      cover: "You're invited",
      tagline: "Request the pleasure of your company at the wedding reception of",
      blessing: "",
      calTitle: (h) => `Reception of ${h}`,
      defaultTime: "20:00",
      sample: { people: { bride: { name: "Pooja" }, groom: { name: "Vihaan" } } },
    },

    anniversary: {
      dayTitle: "The Celebration",
      label: "Anniversary", icon: "heart", desc: "Silver, golden or any milestone year",
      theme: "neelam", themes: ["neelam", "gulmahal", "maharani"],
      people: [{ key: "p1", label: "Husband / Partner" }, { key: "p2", label: "Wife / Partner" }], personFields: ["name"],
      extras: [{ key: "years", label: "Years together", type: "number", placeholder: "25" }],
      hostsLabel: "Hosted by",
      headline: (d) => [nm(d, "p1"), nm(d, "p2")],
      sub: (d) => (ex(d, "years") ? `Celebrating ${ex(d, "years")} years of togetherness` : "Celebrating their anniversary"),
      cover: "Join us to celebrate",
      tagline: "With love and gratitude, we invite you to the anniversary celebration of",
      blessing: "",
      calTitle: (h) => `Anniversary — ${h}`,
      defaultTime: "19:30",
      sample: { people: { p1: { name: "Rajesh" }, p2: { name: "Meera" } }, extras: { years: "25" }, hosts: "Pooja & Rohan" },
    },

    birthday: {
      label: "Birthday Party", icon: "cake", desc: "Birthday bash for any age",
      theme: "taj", themes: ["taj", "confetti", "bubbles"],
      people: [{ key: "star", label: "Birthday person" }], personFields: ["name"],
      extras: [
        { key: "age", label: "Turning (age, optional)", type: "number", placeholder: "30" },
        { key: "dress", label: "Dress code / theme (optional)", placeholder: "Retro Bollywood" },
      ],
      hostsLabel: "Hosted by",
      headline: (d) => [nm(d, "star")],
      sub: (d) => (ex(d, "age") ? `is turning ${ex(d, "age")}!` : "is having a birthday bash!"),
      cover: "You're invited to a party!",
      tagline: "Come celebrate with cake, music and lots of fun",
      blessing: "",
      calTitle: (h, d) => `${h}'s ${ex(d, "age") ? ord(ex(d, "age")) + " " : ""}Birthday`,
      defaultTime: "19:00",
      sample: { people: { star: { name: "Riya" } }, extras: { age: "30", dress: "Retro Bollywood" } },
    },

    firstBirthday: {
      label: "First Birthday", icon: "balloon", desc: "Your little one turns ONE",
      theme: "teddy", themes: ["teddy", "bubbles", "confetti"],
      people: [{ key: "baby", label: "Baby's name" }], personFields: ["name"],
      extras: [{ key: "dress", label: "Party theme (optional)", placeholder: "Jungle Safari" }],
      hostsLabel: "Proud parents",
      headline: (d) => [nm(d, "baby")],
      sub: () => "is turning ONE!",
      cover: "A little someone is turning one",
      tagline: "Join us as we celebrate our little one's first birthday",
      blessing: "",
      calTitle: (h) => `${h}'s 1st Birthday`,
      defaultTime: "17:00",
      sample: { people: { baby: { name: "Aarav" } }, hosts: "Priya & Rahul", extras: { dress: "Jungle Safari" } },
    },

    housewarming: {
      label: "Griha Pravesh", icon: "home", desc: "Traditional housewarming with puja",
      theme: "dwar", themes: ["dwar", "maharani"],
      people: [], personFields: [],
      extras: [{ key: "family", label: "Family name", placeholder: "The Sharma Family" }],
      hostsLabel: "With best compliments from",
      headline: () => ["Griha Pravesh"],
      sub: (d) => (ex(d, "family") ? `${ex(d, "family")} welcomes you to their new home` : "Welcome to our new home"),
      cover: "Shubh Griha Pravesh",
      tagline: "With the blessings of the Almighty, we invite you to bless our new home",
      blessing: "॥ श्री गणेशाय नमः ॥",
      calTitle: (h, d) => `Griha Pravesh${ex(d, "family") ? " — " + ex(d, "family") : ""}`,
      events: true, eventsTitle: "Programme",
      quickAdd: ["Griha Pravesh Puja", "Havan", "Satyanarayan Katha", "Lunch", "Dinner"],
      defaultTime: "09:00",
      sample: {
        extras: { family: "The Sharma Family" }, hosts: "Rajesh & Meera Sharma",
        events: [{ name: "Griha Pravesh Puja", day: 0, time: "09:00" }, { name: "Lunch", day: 0, time: "13:00" }],
      },
    },

    houseParty: {
      label: "New Home Party", icon: "party", desc: "Casual housewarming party with friends",
      theme: "confetti", themes: ["confetti", "dwar", "maharani"],
      people: [{ key: "h1", label: "Host" }, { key: "h2", label: "Co-host (optional)" }], personFields: ["name"],
      extras: [{ key: "dress", label: "Dress code / note (optional)", placeholder: "Come comfy!" }],
      headline: (d) => [nm(d, "h1"), nm(d, "h2")],
      sub: () => "have a new home — let's celebrate!",
      cover: "New home. New memories.",
      tagline: "Food, music and good company — come see our new place",
      blessing: "",
      calTitle: (h) => `Housewarming at ${h}'s`,
      defaultTime: "19:30",
      sample: { people: { h1: { name: "Rohan" }, h2: { name: "Neha" } } },
    },
    babyShower: {
      label: "Godh Bharai", icon: "baby", desc: "Baby shower for the mother-to-be",
      theme: "mamta", themes: ["mamta", "bubbles", "maharani"],
      people: [{ key: "mom", label: "Mother-to-be" }, { key: "dad", label: "Father-to-be (optional)" }], personFields: ["name"],
      extras: [{ key: "dress", label: "Dress code / theme (optional)", placeholder: "Pastels" }],
      hostsLabel: "Hosted by",
      headline: (d) => [nm(d, "mom"), nm(d, "dad")],
      sub: (d) => (nm(d, "dad") ? "are expecting a little one!" : "is expecting a little one!"),
      cover: "A little one is on the way",
      tagline: "With joy in our hearts, we invite you to the Godh Bharai of",
      blessing: "॥ श्री गणेशाय नमः ॥",
      calTitle: (h) => `Godh Bharai — ${h}`,
      defaultTime: "11:00",
      sample: { people: { mom: { name: "Pooja" }, dad: { name: "Vihaan" } }, hosts: "The Sharma & Yadav Families" },
    },

    naamkaran: {
      label: "Naamkaran", icon: "baby", desc: "Naming ceremony for your newborn",
      theme: "gopal", themes: ["gopal", "bubbles", "maharani"],
      people: [{ key: "baby", label: "Baby (optional)" }], personFields: ["name"],
      hostsLabel: "Proud parents",
      headline: (d) => [nm(d, "baby") || "Naamkaran"],
      sub: (d) => (nm(d, "baby") ? "Naamkaran Sanskar" : "The naming ceremony of our little one"),
      cover: "Our little one gets a name",
      tagline: "With the blessings of the Almighty, we invite you to the naming ceremony of our little one",
      blessing: "॥ श्री गणेशाय नमः ॥",
      calTitle: (h) => (h === "Naamkaran" ? "Naamkaran Ceremony" : `Naamkaran of ${h}`),
      events: true, eventsTitle: "Programme",
      quickAdd: ["Naamkaran Puja", "Havan", "Name Reveal", "Lunch", "Dinner"],
      defaultTime: "11:00",
      sample: {
        people: { baby: { name: "Aarav" } }, hosts: "Priya & Rahul",
        events: [{ name: "Naamkaran Puja", day: 0, time: "11:00" }, { name: "Lunch", day: 0, time: "13:30" }],
      },
    },

    mundan: {
      label: "Mundan", icon: "puja", desc: "Mundan Sanskar — first haircut ceremony",
      theme: "maharani", themes: ["maharani", "bubbles"],
      people: [{ key: "child", label: "Child's name" }], personFields: ["name"],
      hostsLabel: "Proud parents",
      headline: (d) => [nm(d, "child")],
      sub: () => "Mundan Sanskar",
      cover: "You're invited to a Mundan ceremony",
      tagline: "With the blessings of the Almighty, we invite you to the Mundan Sanskar of our little one",
      blessing: "॥ श्री गणेशाय नमः ॥",
      calTitle: (h) => `Mundan of ${h}`,
      events: true, eventsTitle: "Programme",
      quickAdd: ["Mundan Ceremony", "Puja", "Havan", "Lunch", "Dinner"],
      defaultTime: "10:00",
      sample: {
        people: { child: { name: "Kabir" } }, hosts: "Priya & Rahul",
        events: [{ name: "Mundan Ceremony", day: 0, time: "10:00" }, { name: "Lunch", day: 0, time: "13:00" }],
      },
    },

    puja: {
      label: "Puja / Jagran", icon: "puja", desc: "Puja, Jagran, Satsang, Katha or Path",
      theme: "maharani", themes: ["maharani"],
      people: [], personFields: [],
      extras: [
        { key: "occasion", label: "Name of the puja", placeholder: "Mata ki Jagran", required: true },
        { key: "family", label: "Family name (optional)", placeholder: "The Sharma Family" },
      ],
      hostsLabel: "With best compliments from",
      headline: (d) => [ex(d, "occasion") || "Puja"],
      sub: (d) => (ex(d, "family") ? `${ex(d, "family")} invites you and your family` : "You and your family are warmly invited"),
      cover: "You are invited",
      tagline: "With the blessings of the Almighty, we humbly invite you to",
      blessing: "॥ Jai Mata Di ॥",
      calTitle: (h, d) => `${h}${ex(d, "family") ? " — " + ex(d, "family") : ""}`,
      events: true, eventsTitle: "Programme",
      quickAdd: ["Puja", "Aarti", "Jagran", "Bhajan Sandhya", "Bhandara"],
      defaultTime: "19:00",
      sample: {
        extras: { occasion: "Mata ki Jagran", family: "The Sharma Family" }, hosts: "Rajesh & Meera Sharma",
        events: [{ name: "Jagran", day: 0, time: "21:00" }, { name: "Bhandara", day: 1, time: "06:00" }],
      },
    },

    retirement: {
      label: "Retirement / Farewell", icon: "gift", desc: "Celebrate a career or say goodbye in style",
      theme: "maharani", themes: ["maharani", "confetti"],
      people: [{ key: "star", label: "Guest of honour" }], personFields: ["name"],
      extras: [
        { key: "years", label: "Years of service (optional)", type: "number", placeholder: "35" },
        { key: "dress", label: "Dress code (optional)", placeholder: "Smart casual" },
      ],
      hostsLabel: "Hosted by",
      headline: (d) => [nm(d, "star")],
      sub: (d) => (ex(d, "years") ? `Celebrating ${ex(d, "years")} years of dedicated service` : "Celebrating a wonderful journey"),
      cover: "Join us to celebrate",
      tagline: "Please join us for a farewell celebration in honour of",
      blessing: "",
      calTitle: (h) => `Farewell — ${h}`,
      defaultTime: "19:00",
      sample: { people: { star: { name: "Mr. Rajesh Sharma" } }, extras: { years: "35" }, hosts: "Pooja & Rohan" },
    },

    festive: {
      dhol: true,
      label: "Festive Party", icon: "diya", desc: "Diwali, Holi, Eid, Christmas or New Year",
      theme: "deepotsav", themes: ["deepotsav", "confetti", "maharani"],
      people: [], personFields: [],
      extras: [
        { key: "festival", label: "Festival", placeholder: "Diwali", required: true },
        { key: "dress", label: "Dress code (optional)", placeholder: "Ethnic wear" },
      ],
      hostsLabel: "Hosted by",
      headline: (d) => [ex(d, "festival") ? `${ex(d, "festival")} Party` : "Festive Party"],
      sub: () => "Lights, laughter and good food — come celebrate with us",
      cover: "You're invited!",
      tagline: "Join us for an evening of celebration",
      blessing: "",
      calTitle: (h) => h,
      defaultTime: "19:30",
      sample: { extras: { festival: "Diwali", dress: "Ethnic wear" }, hosts: "Rohan & Neha" },
    },
  };
})();
