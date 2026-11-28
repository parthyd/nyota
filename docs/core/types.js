/* Nyota invite types. Adding a new type = adding one entry here.
   people:      the named hosts/honourees (fields: name, fullName, parents, grandparents)
   extras:      extra fields for this type
   headline:    names shown big on the invite (array → joined with "&")
   sub:         optional line under the names
   events:      true = sender can add/remove functions
   sides:       true = events can be tagged bride/groom side                         */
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
    maharani: { label: "Maharani", desc: "Maroon, ivory & gold", swatch: ["#5a1e2b", "#c9a24a", "#fbf6ec"] },
    gulabi:   { label: "Gulabi",   desc: "Blush pink & sage",    swatch: ["#b0566f", "#8aa58a", "#fdf5f3"] },
    mangal:   { label: "Mangal",   desc: "Marigold & leaf green", swatch: ["#1f5b3a", "#e8941a", "#fff8ea"] },
    confetti: { label: "Confetti", desc: "Bright party colours",  swatch: ["#3b1e6b", "#ff4f8b", "#fff7fb"] },
    bubbles:  { label: "Bubbles",  desc: "Soft baby pastels",     swatch: ["#3f6fb0", "#ffb38a", "#f4f9ff"] },
    modern:   { label: "Modern",   desc: "Charcoal & terracotta", swatch: ["#2b2b2b", "#c8643b", "#f6f2ec"] },
  };

  window.NYOTA_TYPES = {
    wedding: {
      label: "Wedding", icon: "wedding", desc: "All your functions — Haldi to Reception — in one invite",
      theme: "maharani", themes: ["maharani", "gulabi", "mangal", "modern"],
      people: couple, personFields: fam,
      headline: (d) => [nm(d, "bride"), nm(d, "groom")],
      cover: "You are cordially invited",
      tagline: "Together with their families, invite you to celebrate their wedding",
      blessing: "॥ Shree Ganeshaya Namah ॥",
      calTitle: (h) => `Wedding of ${h}`,
      events: true, sides: true, eventsTitle: "Wedding Festivities",
      quickAdd: ["Haldi", "Mehndi", "Sangeet", "Cocktail Night", "Tilak", "Baraat", "Phere", "Reception"],
      defaultTime: "19:00",
      sample: {
        people: { bride: { name: "Ananya", parents: "Mr. Rajesh & Mrs. Meera Sharma" }, groom: { name: "Parth", parents: "Mr. Suresh & Mrs. Sunita Yadav" } },
        events: [
          { name: "Haldi", day: -2, time: "11:00", side: "both" },
          { name: "Mehndi", day: -2, time: "17:00", side: "both" },
          { name: "Sangeet", day: -1, time: "19:30", side: "both" },
          { name: "Wedding", day: 0, time: "19:00", side: "both" },
        ],
        hashtag: "#AnanyaWedsParth",
      },
    },

    engagement: {
      label: "Engagement", icon: "ring", desc: "Ring ceremony, Roka or Sagai",
      theme: "gulabi", themes: ["gulabi", "maharani", "modern"],
      people: couple, personFields: fam,
      headline: (d) => [nm(d, "bride"), nm(d, "groom")],
      sub: () => "are getting engaged",
      cover: "Save the date",
      tagline: "Together with their families, joyfully invite you to the engagement ceremony of",
      blessing: "॥ Shree Ganeshaya Namah ॥",
      calTitle: (h) => `Engagement of ${h}`,
      defaultTime: "18:00",
      sample: { people: { bride: { name: "Ananya" }, groom: { name: "Parth" } } },
    },

    reception: {
      label: "Reception", icon: "reception", desc: "A standalone wedding reception invite",
      theme: "maharani", themes: ["maharani", "gulabi", "modern"],
      people: couple, personFields: fam,
      headline: (d) => [nm(d, "bride"), nm(d, "groom")],
      cover: "You're invited",
      tagline: "Request the pleasure of your company at the wedding reception of",
      blessing: "",
      calTitle: (h) => `Reception of ${h}`,
      defaultTime: "20:00",
      sample: { people: { bride: { name: "Ananya" }, groom: { name: "Parth" } } },
    },

    anniversary: {
      label: "Anniversary", icon: "heart", desc: "Silver, golden or any milestone year",
      theme: "maharani", themes: ["maharani", "gulabi", "modern"],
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
      sample: { people: { p1: { name: "Rajesh" }, p2: { name: "Meera" } }, extras: { years: "25" }, hosts: "Ananya & Rohan" },
    },

    birthday: {
      label: "Birthday Party", icon: "cake", desc: "Birthday bash for any age",
      theme: "confetti", themes: ["confetti", "modern", "bubbles"],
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
      theme: "bubbles", themes: ["bubbles", "confetti", "gulabi"],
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
      theme: "mangal", themes: ["mangal", "maharani", "modern"],
      people: [], personFields: [],
      extras: [{ key: "family", label: "Family name", placeholder: "The Sharma Family" }],
      hostsLabel: "With best compliments from",
      headline: () => ["Griha Pravesh"],
      sub: (d) => (ex(d, "family") ? `${ex(d, "family")} welcomes you to their new home` : "Welcome to our new home"),
      cover: "Shubh Griha Pravesh",
      tagline: "With the blessings of the Almighty, we invite you to bless our new home",
      blessing: "॥ Shree Ganeshaya Namah ॥",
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
      theme: "modern", themes: ["modern", "confetti", "mangal"],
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
  };
})();
