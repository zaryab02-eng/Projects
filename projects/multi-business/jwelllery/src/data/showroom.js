// The "showroom" block on the Home page. DRAFT wording: show it to the owner first.
//
// Photos: copy 3 photos into /public/showroom/ and use the names below (or change the paths).
//   1 = the main photo, tall (portrait, 4:5)     2 = a second view (portrait, 4:5)     3 = wide (landscape, 3:2)
// Until a photo exists, a quiet drawing is shown in its place, so nothing looks broken.

export const showroom = {
  eyebrow: "The showroom",
  headingA: "Come in. Take your",
  headingEm: "time.",
  paragraphs: [
    "Most of our work happens in the showroom at Ghantaghar: pieces laid out in good light, a seat for the whole family, and no hurry to decide.",
    "Bring a photo, a design from home, or simply an occasion. We will show you what we have, explain the metal, purity and weight, and help you choose.",
  ],
  linkText: "Plan your visit",
  photos: [
    { src: "/showroom/showroom-1.jpg", alt: "Inside the showroom", caption: "The showroom, Ghantaghar" },
    { src: "/showroom/showroom-2.jpg", alt: "Jewellery on display", caption: "Gold, in good light" },
    { src: "/showroom/showroom-3.jpg", alt: "The showroom counter", caption: "Take a seat, take your time" },
  ],
};
