
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Employee = require('../models/Employee');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const serializeUser = (user, includeToken = false) => {
  const payload = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    address: user.address || '',
    bio: user.bio || '',
    profileImage: user.profileImage?.data
      ? {
          data: user.profileImage.data,
          contentType: user.profileImage.contentType,
          fileName: user.profileImage.fileName,
          updatedAt: user.profileImage.updatedAt
        }
      : null
  };

  if (includeToken) {
    payload.token = generateToken(user._id);
  }

  return payload;
};

const register = async (req, res) => {
  try {
    const { name, email, password, role = 'employee' } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ name, email, password, role });

    if (user.role === 'employee') {
      await Employee.create({
        name: user.name,
        email: user.email,
        userId: user._id
      });
    }

    res.status(201).json(serializeUser(user, true));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json(serializeUser(user, true));
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMe = async (req, res) => {
  res.json(serializeUser(req.user));
};

const updateProfile = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      bio,
      removeProfileImage,
      currentPassword,
      newPassword
    } = req.body || {};
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: user._id } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email is already in use' });
      }
    }

    user.name = name?.trim() || user.name;
    user.email = email?.trim() || user.email;
    user.phone = phone?.trim() || '';
    user.address = address?.trim() || '';
    user.bio = bio?.trim() || '';

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to change password' });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters' });
      }

      const passwordMatches = await user.matchPassword(currentPassword);
      if (!passwordMatches) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      user.password = newPassword;
    }

    if (removeProfileImage === 'true' || removeProfileImage === true) {
      user.profileImage = {
        data: '',
        contentType: '',
        fileName: '',
        updatedAt: undefined
      };
    } else if (req.file) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      const contentType = req.file.mimetype || '';

      if (!allowedTypes.includes(contentType)) {
        return res.status(400).json({ message: 'Only JPG, PNG, WEBP, and GIF images are allowed' });
      }

      user.profileImage = {
        data: req.file.buffer.toString('base64'),
        contentType,
        fileName: req.file.originalname || 'profile-image',
        updatedAt: new Date()
      };
    }

    const savedUser = await user.save();

    if (savedUser.role === 'employee') {
      await Employee.findOneAndUpdate(
        { userId: savedUser._id },
        {
          name: savedUser.name,
          email: savedUser.email,
          phone: savedUser.phone,
          address: savedUser.address
        }
      );
    }

    res.json(serializeUser(savedUser));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, getMe, updateProfile };
