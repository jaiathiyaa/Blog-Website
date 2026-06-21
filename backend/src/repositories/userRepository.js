import User from '../models/User.js';

export const findById = async (id, selectPassword = false) => {
  const query = User.findById(id);
  if (selectPassword) {
    query.select('+password');
  }
  return await query.exec();
};

export const findByEmail = async (email, selectPassword = false) => {
  const query = User.findOne({ email });
  if (selectPassword) {
    query.select('+password');
  }
  return await query.exec();
};

export const create = async (userData) => {
  return await User.create(userData);
};

export const update = async (id, userData) => {
  return await User.findByIdAndUpdate(id, userData, { new: true, runValidators: true });
};

export const remove = async (id) => {
  return await User.findByIdAndDelete(id);
};

export const listUsers = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const users = await User.find().skip(skip).limit(limit).lean();
  const total = await User.countDocuments();
  return { users, total };
};
