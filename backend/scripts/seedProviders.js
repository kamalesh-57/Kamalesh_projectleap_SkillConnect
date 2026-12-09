import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import ProviderProfile from '../models/ProviderProfile.js';

const providers = [
  ['Arjun Kumar', 'arjun.electrician@skillconnect.local', 'Electrician', ['Electrical repair', 'Wiring', 'Appliance installation'], 'Coimbatore', 'Reliable residential electrician for wiring, switchboards, fans, and appliance installation.', 599, 8, 4.8, 36],
  ['Priya Sharma', 'priya.plumber@skillconnect.local', 'Plumber', ['Pipe repair', 'Leak detection', 'Bathroom fittings'], 'Coimbatore', 'Experienced plumber for leaks, blocked drains, bathroom fittings, and emergency repairs.', 499, 6, 4.7, 28],
  ['Ravi Menon', 'ravi.tutor@skillconnect.local', 'Tutor', ['Math', 'Science', 'Exam preparation'], 'Coimbatore', 'Friendly home tutor for mathematics, science, and school exam preparation.', 399, 7, 4.9, 42],
  ['Nisha Patel', 'nisha.photographer@skillconnect.local', 'Photography', ['Portraits', 'Events', 'Product photography'], 'Coimbatore', 'Creative photographer available for portraits, family events, and product shoots.', 2499, 5, 4.8, 31],
  ['Vikram Singh', 'vikram.carpenter@skillconnect.local', 'Carpenter', ['Furniture repair', 'Custom shelves', 'Woodwork'], 'Coimbatore', 'Skilled carpenter for furniture repair, custom shelves, doors, and small woodwork projects.', 699, 10, 4.6, 24],
  ['Meera Nair', 'meera.cleaning@skillconnect.local', 'House Cleaning', ['Deep cleaning', 'Kitchen cleaning', 'Move-in cleaning'], 'Coimbatore', 'Thorough home and kitchen cleaning with flexible weekend appointments.', 799, 4, 4.9, 39],
  ['Karthik Raj', 'karthik.mechanic@skillconnect.local', 'Vehicle Mechanic', ['Bike service', 'Car diagnostics', 'Battery repair'], 'Coimbatore', 'On-call vehicle mechanic for routine servicing, diagnostics, and minor roadside repairs.', 549, 9, 4.7, 33],
  ['Ananya Das', 'ananya.designer@skillconnect.local', 'Graphic Design', ['Branding', 'Social media', 'Print design'], 'Coimbatore', 'Graphic designer creating clean brand identities, social posts, menus, and print materials.', 899, 6, 4.8, 27],
  ['Suresh Babu', 'suresh.painter@skillconnect.local', 'Painter', ['Interior painting', 'Exterior painting', 'Wall touch-ups'], 'Coimbatore', 'Interior and exterior painting for homes, offices, and small commercial spaces.', 1299, 12, 4.6, 22],
  ['Divya Iyer', 'divya.cook@skillconnect.local', 'Home Cook', ['Daily meals', 'Event catering', 'Vegetarian cooking'], 'Coimbatore', 'Experienced home cook offering daily meals, family events, and vegetarian catering.', 449, 5, 4.9, 35],
  ['Kavya Rajan', 'kavya.makeup@skillconnect.local', 'Makeup Artist', ['Bridal makeup', 'Party makeup', 'Hair styling'], 'Coimbatore', 'Professional makeup artist for weddings, parties, photo shoots, and special occasions.', 1499, 7, 4.9, 46],
  ['Rohan Kapoor', 'rohan.events@skillconnect.local', 'Event Planner', ['Wedding planning', 'Corporate events', 'Venue coordination'], 'Coimbatore', 'Event planner for weddings, birthdays, corporate meetings, and complete occasion management.', 4999, 9, 4.8, 38],
  ['Sanjay Varma', 'sanjay.technician@skillconnect.local', 'Technician', ['Computer repair', 'Printer repair', 'CCTV installation'], 'Coimbatore', 'Technical support for computers, printers, network devices, and CCTV installation.', 649, 8, 4.7, 29],
  ['Leena George', 'leena.webdeveloper@skillconnect.local', 'Web Developer', ['Website development', 'React', 'E-commerce'], 'Coimbatore', 'Web developer creating responsive business websites, portfolios, and e-commerce stores.', 2999, 6, 4.9, 34],
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required');

  await mongoose.connect(uri);
  for (const [name, email, category, skills, location, description, pricing, experience, averageRating, reviewCount] of providers) {
    const password = await bcrypt.hash(`Demo${name.replace(/\s/g, '')}123!`, 12);
    const user = await User.findOneAndUpdate(
      { email },
      { name, email, password, role: 'provider', phone: '+91 98765 43210', location },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    await ProviderProfile.findOneAndUpdate(
      { userId: user._id },
      {
        category,
        skills,
        serviceLocation: location,
        description,
        pricing,
        experience,
        availability: true,
        verificationStatus: 'verified',
        averageRating,
        reviewCount,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }
  console.log(`Seeded ${providers.length} general-job providers.`);
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error('Unable to seed providers:', error.message);
  process.exitCode = 1;
});
