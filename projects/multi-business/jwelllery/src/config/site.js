// Edit business details here. Every page reads from this one file.
export const site = {
  nameLine1: "Gauri Shankar Prasad Saraf",
  nameLine2: "& Santosh Kumar Jewellers",
  fullName: "Gauri Shankar Prasad Saraf & Santosh Kumar Jewellers",
  tagline: "Gold & Silver Jewellery · Gorakhpur",
  addressLines: [
    "Ghantaghar, Gopi Gali, Bade Kajipur,",
    "Diwan Dayaram, Gorakhpur - 273005,",
    "Uttar Pradesh",
  ],
  phoneDisplay: "099565 62120",
  phoneTel: "+919956562120",
  // digits only, country code first, no + or spaces. Change if the WhatsApp number is different.
  whatsappNumber: "919956562120",
  mapQuery: "Gauri Shankar Prasad Saraf and Santosh Kumar Jewellers Ghantaghar Gopi Gali Gorakhpur",
};

export const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`;

export const whatsappLink = (text) =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
