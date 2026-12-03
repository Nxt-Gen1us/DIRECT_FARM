// Mock in-memory database for development when MongoDB is not available
import bcrypt from 'bcryptjs';

let mockDatabase = {
  users: [],
  farmers: [],
  products: [],
  orders: [],
  payments: [],
};

// Initialize mock database with demo accounts
export const initializeMockDb = async () => {
  const hashedPassword = await bcrypt.hash('FarmDirect2026!', 10);

  mockDatabase.users = [
    {
      _id: 'admin-1',
      firstName: 'DirectFarm',
      lastName: 'Admin',
      email: 'admin@directfarm.com',
      password: hashedPassword,
      role: 'admin',
      isVerified: true,
      walletBalance: 50000,
      createdAt: new Date(),
      updatedAt: new Date(),
      addresses: [{
        label: 'HQ',
        street: '100 Agricultural Hub Expressway',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
        country: 'India'
      }]
    },
    {
      _id: 'farmer-1',
      firstName: 'Ramesh',
      lastName: 'Patel',
      email: 'ramesh.farmer@directfarm.com',
      password: hashedPassword,
      role: 'farmer',
      isVerified: true,
      walletBalance: 12500,
      createdAt: new Date(),
      updatedAt: new Date(),
      addresses: [{
        label: 'Farm House',
        street: 'Plot 42, Green Valley Organic Zone',
        city: 'Nashik',
        state: 'Maharashtra',
        postalCode: '422001',
        country: 'India'
      }]
    },
    {
      _id: 'farmer-2',
      firstName: 'Priya',
      lastName: 'Sharma',
      email: 'priya.farmer@directfarm.com',
      password: hashedPassword,
      role: 'farmer',
      isVerified: true,
      walletBalance: 8900,
      createdAt: new Date(),
      updatedAt: new Date(),
      addresses: [{
        label: 'Sunrise Orchards',
        street: 'Orchard Lane, Highway 8',
        city: 'Ratnagiri',
        state: 'Maharashtra',
        postalCode: '415612',
        country: 'India'
      }]
    },
    {
      _id: 'customer-1',
      firstName: 'Rahul',
      lastName: 'Verma',
      email: 'rahul.customer@directfarm.com',
      password: hashedPassword,
      role: 'customer',
      isVerified: true,
      walletBalance: 3200,
      createdAt: new Date(),
      updatedAt: new Date(),
      addresses: [{
        label: 'Home',
        street: 'Flat 402, Highrise Apartments, MG Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
        country: 'India'
      }]
    },
    {
      _id: 'customer-2',
      firstName: 'Sneha',
      lastName: 'Kulkarni',
      email: 'sneha.customer@directfarm.com',
      password: hashedPassword,
      role: 'customer',
      isVerified: true,
      walletBalance: 1500,
      createdAt: new Date(),
      updatedAt: new Date(),
      addresses: [{
        label: 'Apartment',
        street: '12 Sunshine Enclave, Baner',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411045',
        country: 'India'
      }]
    }
  ];

  console.log('✅ Mock database initialized with 5 demo accounts');
  return mockDatabase;
};

// Mock user model
export const createMockUserModel = () => {
  return {
    findByEmail: async (email) => {
      return mockDatabase.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    },
    findById: async (id) => {
      return mockDatabase.users.find(u => u._id === id);
    },
    create: async (userData) => {
      const newUser = {
        _id: `user-${Date.now()}`,
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
        sessions: []
      };
      mockDatabase.users.push(newUser);
      return newUser;
    },
    countDocuments: async () => mockDatabase.users.length,
    deleteMany: async () => ({ deletedCount: mockDatabase.users.length }),
    findByVerificationToken: async (token) => {
      return mockDatabase.users.find(u => u.verificationToken === token);
    },
    findByPasswordResetToken: async (token) => {
      return mockDatabase.users.find(u => u.passwordResetToken === token);
    },
    updateById: async (id, updates) => {
      const user = mockDatabase.users.find(u => u._id === id);
      if (user) {
        Object.assign(user, updates, { updatedAt: new Date() });
      }
      return user;
    },
    addSession: async (userId, session) => {
      const user = mockDatabase.users.find(u => u._id === userId);
      if (user) {
        if (!user.sessions) user.sessions = [];
        user.sessions.push(session);
      }
      return user;
    },
    removeSession: async (userId, refreshToken) => {
      const user = mockDatabase.users.find(u => u._id === userId);
      if (user && user.sessions) {
        user.sessions = user.sessions.filter(s => s.refreshToken !== refreshToken);
      }
      return user;
    },
    replaceSession: async (userId, oldRefreshToken, newSession) => {
      const user = mockDatabase.users.find(u => u._id === userId);
      if (user && user.sessions) {
        const index = user.sessions.findIndex(s => s.refreshToken === oldRefreshToken);
        if (index >= 0) {
          user.sessions[index] = newSession;
        }
      }
      return user;
    }
  };
};

export default mockDatabase;
