// db.js
// Upgraded custom database client using localStorage with dynamic fields, messaging markers, and profile managers.
import { chefs as initialChefs, chefMenus as initialChefMenus } from './data/mockData';

// Helper for local storage
export const getStorage = (key) => {
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
};

export const setStorage = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Seed database on startup if empty
const seedDatabase = () => {
  // Seed Users
  if (!localStorage.getItem('users')) {
    setStorage('users', []);
  }

  // Seed Chefs
  if (!localStorage.getItem('chefs') || getStorage('chefs').length === 0) {
    const mappedChefs = initialChefs.map(c => ({
      uid: String(c.id),
      chefId: String(c.id),
      chefName: c.name,
      rating: c.rating,
      description: c.description,
      image: c.image,
      specialties: c.specialties,
      available: true, // Seeding available field
      createdAt: new Date().toISOString()
    }));
    setStorage('chefs', mappedChefs);
  }

  // Seed Foods
  if (!localStorage.getItem('foods') || getStorage('foods').length === 0) {
    const mappedFoods = [];
    Object.entries(initialChefMenus).forEach(([chefId, items]) => {
      items.forEach(item => {
        mappedFoods.push({
          id: String(item.id),
          chefId: String(chefId),
          name: item.name,
          category: item.category,
          price: item.price,
          image: item.image,
          createdAt: new Date().toISOString()
        });
      });
    });
    setStorage('foods', mappedFoods);
  }

  // Seed Orders
  if (!localStorage.getItem('orders')) {
    setStorage('orders', []);
  }

  // Seed Messages
  if (!localStorage.getItem('messages')) {
    setStorage('messages', []);
  }
};

// Initialize
seedDatabase();

// Cryptographic hash using SHA-256 (Web Crypto API)
export async function hashPassword(password) {
  const msgUint8 = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Pub/Sub Listener System for Real-time Subscriptions
const listeners = {};

export function subscribeToCollection(collectionName, callback, filterFn) {
  const getFilteredData = () => {
    const data = getStorage(collectionName);
    return filterFn ? data.filter(filterFn) : data;
  };

  const wrapperCallback = () => {
    callback(getFilteredData());
  };

  if (!listeners[collectionName]) {
    listeners[collectionName] = [];
  }
  listeners[collectionName].push(wrapperCallback);

  // Run immediately with current state
  callback(getFilteredData());

  // Return unsubscribe function
  return () => {
    listeners[collectionName] = listeners[collectionName].filter(cb => cb !== wrapperCallback);
  };
}

export function notifyListeners(collectionName) {
  if (listeners[collectionName]) {
    listeners[collectionName].forEach(callback => callback());
  }
}

// Database API Methods

// Users / Auth
export async function registerUser(email, password, name, role, additionalData = {}) {
  await new Promise(resolve => setTimeout(resolve, 100));

  const users = getStorage('users');
  const lowercaseEmail = email.toLowerCase().trim();
  if (users.some(u => u.email.toLowerCase() === lowercaseEmail)) {
    throw new Error('This email is already registered. Please login.');
  }

  const hashedPassword = await hashPassword(password);
  const uid = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  
  const newUser = {
    uid,
    email: lowercaseEmail,
    password: hashedPassword,
    name: name.trim(),
    role,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  setStorage('users', users);
  notifyListeners('users');

  // If registering as a cook, create a chef profile
  if (role === 'cook') {
    const chefs = getStorage('chefs');
    const newChef = {
      uid,
      chefId: uid,
      chefName: additionalData.chefName || name,
      gender: additionalData.gender || 'female',
      image: additionalData.image || (additionalData.gender === 'male' ? '/assets/male_chef_avatar.png' : '/assets/female_chef_avatar.png'),
      rating: 5.0,
      specialties: additionalData.specialties || ['Home Cooking'],
      description: additionalData.description || `Delicious home-cooked meals by ${additionalData.chefName || name}`,
      available: true, // Default to available
      createdAt: new Date().toISOString()
    };
    chefs.push(newChef);
    setStorage('chefs', chefs);
    notifyListeners('chefs');
  }

  return { uid, email: newUser.email, name: newUser.name, role: newUser.role };
}

export async function loginUser(email, password) {
  await new Promise(resolve => setTimeout(resolve, 100));

  const users = getStorage('users');
  const lowercaseEmail = email.toLowerCase().trim();
  const user = users.find(u => u.email.toLowerCase() === lowercaseEmail);

  if (!user) {
    throw new Error('User not found');
  }

  const hashedPassword = await hashPassword(password);
  if (user.password !== hashedPassword) {
    throw new Error('Incorrect password');
  }

  // Get chef profile details if cook
  let chefDetails = {};
  if (user.role === 'cook') {
    const chefs = getStorage('chefs');
    const chef = chefs.find(c => c.uid === user.uid);
    if (chef) {
      chefDetails = {
        chefName: chef.chefName,
        image: chef.image,
        description: chef.description,
        gender: chef.gender,
        specialties: chef.specialties,
        available: chef.available !== undefined ? chef.available : true
      };
    }
  }

  return { 
    uid: user.uid, 
    email: user.email, 
    name: user.name, 
    role: user.role,
    ...chefDetails
  };
}

// Chefs
export async function getChefs() {
  const chefs = getStorage('chefs');
  const foods = getStorage('foods');
  // Dynamically calculate dishes count for each chef
  return chefs.map(chef => ({
    ...chef,
    dishesCount: foods.filter(f => f.chefId === chef.uid).length
  }));
}

export async function getChef(uid) {
  const chefs = getStorage('chefs');
  const chef = chefs.find(c => c.uid === uid) || null;
  if (chef) {
    const foods = getStorage('foods');
    return {
      ...chef,
      dishesCount: foods.filter(f => f.chefId === chef.uid).length
    };
  }
  return null;
}

export async function updateChefProfile(chefId, profileData) {
  const chefs = getStorage('chefs');
  const index = chefs.findIndex(c => c.uid === chefId);
  if (index !== -1) {
    chefs[index] = { ...chefs[index], ...profileData };
    setStorage('chefs', chefs);
    notifyListeners('chefs');

    // Synchronize updates with users list & session
    const users = getStorage('users');
    const uIndex = users.findIndex(u => u.uid === chefId);
    if (uIndex !== -1) {
      if (profileData.chefName) {
        users[uIndex].name = profileData.chefName;
      }
      setStorage('users', users);
      notifyListeners('users');
    }

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser && currentUser.uid === chefId) {
      const merged = { ...currentUser, ...profileData };
      if (profileData.chefName) {
        merged.name = profileData.chefName;
        merged.chefName = profileData.chefName;
      }
      localStorage.setItem('currentUser', JSON.stringify(merged));
    }
    
    return chefs[index];
  }
  throw new Error('Chef profile not found');
}

// Foods
export async function getFoods(chefId) {
  const foods = getStorage('foods');
  return foods.filter(f => f.chefId === chefId);
}

export async function addFood(foodData) {
  const foods = getStorage('foods');
  const newFood = {
    id: 'food_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    ...foodData,
    createdAt: new Date().toISOString()
  };
  foods.push(newFood);
  setStorage('foods', foods);
  notifyListeners('foods');
  notifyListeners('chefs'); // Recalculate dishes count on chefs
  return newFood;
}

export async function deleteFood(id) {
  let foods = getStorage('foods');
  foods = foods.filter(f => f.id !== id);
  setStorage('foods', foods);
  notifyListeners('foods');
  notifyListeners('chefs'); // Recalculate dishes count on chefs
  return true;
}

export async function updateFood(id, updatedFields) {
  const foods = getStorage('foods');
  const index = foods.findIndex(f => f.id === id);
  if (index !== -1) {
    foods[index] = { ...foods[index], ...updatedFields };
    setStorage('foods', foods);
    notifyListeners('foods');
    return foods[index];
  }
  throw new Error('Food item not found');
}

// Orders
export async function addOrder(orderData) {
  const orders = getStorage('orders');
  const newOrder = {
    id: 'order_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    ...orderData,
    isReadByChef: false, // Notification flag for new order alert for Cook
    isViewedByUser: true, // Notification flag for status change alert for User (initially viewed on checkout)
    createdAt: new Date().toISOString()
  };
  orders.push(newOrder);
  setStorage('orders', orders);
  notifyListeners('orders');
  return newOrder;
}

export async function updateOrder(id, updatedFields) {
  const orders = getStorage('orders');
  const index = orders.findIndex(o => o.id === id);
  if (index !== -1) {
    // If status is being updated, flag it as unviewed by the user so they get a badge
    const previousStatus = orders[index].status;
    const isStatusChanged = updatedFields.status && updatedFields.status !== previousStatus;
    
    orders[index] = { 
      ...orders[index], 
      ...updatedFields,
      isViewedByUser: isStatusChanged ? false : orders[index].isViewedByUser
    };
    
    setStorage('orders', orders);
    notifyListeners('orders');
    return orders[index];
  }
  throw new Error('Order not found');
}

export async function markOrdersAsReadByChef(chefId) {
  const orders = getStorage('orders');
  let changed = false;
  const updated = orders.map(order => {
    if (order.chefId === chefId && !order.isReadByChef) {
      changed = true;
      return { ...order, isReadByChef: true };
    }
    return order;
  });
  if (changed) {
    setStorage('orders', updated);
    notifyListeners('orders');
  }
}

export async function markOrdersAsViewedByUser(userId) {
  const orders = getStorage('orders');
  let changed = false;
  const updated = orders.map(order => {
    if (order.userId === userId && !order.isViewedByUser) {
      changed = true;
      return { ...order, isViewedByUser: true };
    }
    return order;
  });
  if (changed) {
    setStorage('orders', updated);
    notifyListeners('orders');
  }
}

// Messages
export async function addMessage(msgData) {
  const messages = getStorage('messages');
  const newMsg = {
    id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    ...msgData,
    isRead: false, // Track unread status for message badges
    timestamp: Date.now()
  };
  messages.push(newMsg);
  setStorage('messages', messages);
  notifyListeners('messages');
  return newMsg;
}

export async function markMessagesAsRead(userId, contactId) {
  const messages = getStorage('messages');
  let changed = false;
  const updated = messages.map(msg => {
    // Mark messages sent to us from this contact as read
    if (msg.receiverId === userId && msg.senderId === contactId && !msg.isRead) {
      changed = true;
      return { ...msg, isRead: true };
    }
    return msg;
  });
  if (changed) {
    setStorage('messages', updated);
    notifyListeners('messages');
  }
}
