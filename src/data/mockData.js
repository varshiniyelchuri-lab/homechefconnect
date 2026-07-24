export const chefs = [
  {
    id: 1,
    name: 'Varshini Foods',
    rating: 4.8,
    description: 'Authentic South Indian home-cooked meals.',
    image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=400&q=80',
    specialties: ['South Indian', 'Vegetarian']
  },
  {
    id: 2,
    name: "Mama Raj's Kitchen",
    rating: 4.9,
    description: 'Spicy and flavorful North Indian curries.',
    image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400&q=80',
    specialties: ['North Indian', 'Curries']
  },
  {
    id: 3,
    name: 'Healthy Bowls by Sarah',
    rating: 4.7,
    description: 'Fresh, organic, and healthy salads.',
    image: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=400&q=80',
    specialties: ['Healthy', 'Salads']
  }
];

export const chefMenus = {
  1: [
    { id: 101, category: 'Tiffin', name: 'Idli Sambar', price: 5.99, image: 'https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?w=400&q=80' },
    { id: 102, category: 'Tiffin', name: 'Masala Dosa', price: 7.50, image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&q=80' },
    { id: 103, category: 'Lunch', name: 'South Indian Thali', price: 12.99, image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=400&q=80' },
    { id: 104, category: 'Dinner', name: 'Chapati with Kurma', price: 8.99, image: 'https://images.unsplash.com/photo-1565557613262-b8d910de59a8?w=400&q=80' }
  ],
  2: [
    { id: 201, category: 'Lunch', name: 'Chicken Biryani', price: 14.99, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=80' },
    { id: 202, category: 'Lunch', name: 'Paneer Butter Masala', price: 11.99, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc0?w=400&q=80' },
    { id: 203, category: 'Dinner', name: 'Mutton Curry', price: 16.50, image: 'https://images.unsplash.com/photo-1574484284002-952d92456975?w=400&q=80' }
  ],
  3: [
    { id: 301, category: 'Tiffin', name: 'Oatmeal Bowl', price: 6.99, image: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400&q=80' },
    { id: 302, category: 'Lunch', name: 'Quinoa Salad', price: 10.99, image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80' },
    { id: 303, category: 'Dinner', name: 'Grilled Chicken Salad', price: 13.99, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80' }
  ]
};
