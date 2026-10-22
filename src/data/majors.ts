/**
 * Fields of study that get their own landing page (/majors/[slug]). `names` are the English program
 * names that belong to the field, exactly as stored on the programs.
 */
export const MAJORS = [
  { slug: "medicine", name: "پزشکی", names: ["Medicine"] },
  { slug: "dentistry", name: "دندانپزشکی", names: ["Dentistry"] },
  { slug: "pharmacy", name: "داروسازی", names: ["Pharmacy"] },
  { slug: "nursing", name: "پرستاری", names: ["Nursing"] },
  { slug: "physiotherapy", name: "فیزیوتراپی", names: ["Physiotherapy and Rehabilitation"] },
  { slug: "nutrition-and-dietetics", name: "تغذیه و رژیم‌درمانی", names: ["Nutrition and Dietetics"] },
  { slug: "psychology", name: "روانشناسی", names: ["Psychology"] },
  { slug: "law", name: "حقوق", names: ["Law"] },
  { slug: "computer-engineering", name: "مهندسی کامپیوتر", names: ["Computer Engineering"] },
  { slug: "software-engineering", name: "مهندسی نرم‌افزار", names: ["Software Engineering"] },
  { slug: "artificial-intelligence-engineering", name: "مهندسی هوش مصنوعی", names: ["Artificial Intelligence Engineering", "Artificial Intelligence and Data Engineering"] },
  { slug: "electrical-electronics-engineering", name: "مهندسی برق و الکترونیک", names: ["Electrical and Electronics Engineering", "Electrical-Electronics Engineering"] },
  { slug: "industrial-engineering", name: "مهندسی صنایع", names: ["Industrial Engineering"] },
  { slug: "civil-engineering", name: "مهندسی عمران", names: ["Civil Engineering"] },
  { slug: "mechanical-engineering", name: "مهندسی مکانیک", names: ["Mechanical Engineering"] },
  { slug: "biomedical-engineering", name: "مهندسی پزشکی", names: ["Biomedical Engineering"] },
  { slug: "architecture", name: "معماری", names: ["Architecture"] },
  { slug: "interior-architecture", name: "معماری داخلی", names: ["Interior Architecture", "Interior Architecture and Environmental Design"] },
  { slug: "business-administration", name: "مدیریت بازرگانی", names: ["Business Administration"] },
  { slug: "gastronomy", name: "آشپزی و گاسترونومی", names: ["Gastronomy and Culinary Arts"] },
];
export type Major = (typeof MAJORS)[number];
