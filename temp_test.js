import { computeSeoScore } from './js/utils.js';
const r = {
  meta_title:'x',
  meta_description:'y',
  seo_slug:'z',
  product_description:'Experience the understated luxury of 18k gold with our floral charm necklace, a sophisticated accessory that seamlessly transitions from day to night. The delicate chain and intricately crafted flower motifs are hallmarks of exceptional craftsmanship, while the 18k gold plating ensures a high-quality finish that resists tarnishing. Perfect for making a subtle yet stylish statement, this necklace is ideal for dressing up or dressing down, pairing well with everything from a simple white tee to a flowing evening gown. Whether you\\'re seeking to add a touch of elegance to your workwear or a whimsical touch to your weekend look, this 18k gold flower charm necklace is a thoughtful and versatile choice. Its refined aesthetic is characterized by delicate details and subtle shine, making it an excellent addition to any jewelry collection. From casual brunch to formal events, this necklace\\'s understated yet sophisticated design ensures it will remain a timeless favorite for years to come.',
  alt_text:'alt',
  productName:'Minimal Gold Flower Charm Necklace',
  category:'Jewellery & Accessories',
  focus_keywords:['a','b','c','d','e'],
  product_tags:['a','b','c','d','e']
};
console.log(JSON.stringify(computeSeoScore(r), null, 2));
