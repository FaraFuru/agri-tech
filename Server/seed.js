import dotenv from 'dotenv';
import fs from 'fs';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import AuditLog from './models/AuditLog.js';
import Booking from './models/Booking.js';
import Crop from './models/Crop.js';
import CropGuide from './models/CropGuide.js';
import Farm from './models/Farm.js';
import ForumPost from './models/ForumPost.js';
import PestAlert from './models/PestAlert.js';
import Product from './models/Product.js';
import SoilReport from './models/SoilReport.js';
import User from './models/User.js';
import { evaluateSoilAndCrop } from './utils/agroEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

async function seedDatabase() {
  try {
    await connectDB();
    console.log('Connected to MongoDB Atlas (project5). Clearing existing collections...');

    await Promise.all([
      User.deleteMany({}),
      Farm.deleteMany({}),
      Crop.deleteMany({}),
      CropGuide.deleteMany({}),
      SoilReport.deleteMany({}),
      PestAlert.deleteMany({}),
      Product.deleteMany({}),
      Booking.deleteMany({}),
      ForumPost.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);

    // 1. Users (create individually so pre-save bcrypt hook runs cleanly)
    const ravi = await User.create({
      name: 'Ravi Kumar',
      email: 'ravi@agritech.demo',
      password: 'Farmer@123',
      role: 'farmer',
      phone: '+91 98480 22110',
      address: 'Plot 14, Shamshabad Road, Hyderabad Outskirts, Telangana',
      region: 'Hyderabad, Telangana',
      isVerified: true,
      preferredLanguage: 'en',
    });

    const sita = await User.create({
      name: 'Sita Devi',
      email: 'sita@agritech.demo',
      password: 'Farmer@123',
      role: 'farmer',
      phone: '+91 97011 45890',
      address: 'Village Ward 4, Warangal Rural, Telangana',
      region: 'Warangal, Telangana',
      isVerified: true,
      preferredLanguage: 'hi',
    });

    const expert = await User.create({
      name: 'Dr. Meera Nair',
      email: 'expert@agritech.demo',
      password: 'Expert@123',
      role: 'expert',
      phone: '+91 94401 88321',
      address: 'ICAR Regional Agro-Advisory Center, Hyderabad',
      region: 'Telangana & Deccan Plateau',
      specialization: 'Soil Fertility & Integrated Pest Management',
      isVerified: true,
      preferredLanguage: 'en',
    });

    const admin = await User.create({
      name: 'Ananya Rao',
      email: 'admin@agritech.demo',
      password: 'Admin@123',
      role: 'admin',
      phone: '+91 90001 11223',
      address: 'AgriTech Digital Hub, HITEC City, Hyderabad',
      region: 'National Operations',
      isVerified: true,
      preferredLanguage: 'en',
    });

    // 2. Crop Guides from static crops.json
    const cropsJsonPath = path.join(__dirname, 'data', 'crops.json');
    const cropGuideData = JSON.parse(fs.readFileSync(cropsJsonPath, 'utf-8'));
    const guides = await CropGuide.insertMany(cropGuideData);
    const guideMap = new Map(guides.map((g) => [g.name.toLowerCase(), g]));

    // 3. Farms
    const [riceFarm, groundnutFarm, vegetableFarm, warangalFarm] = await Farm.insertMany([
      {
        owner: ravi._id,
        name: 'Green Valley Basmati Farm',
        location: 'Hyderabad City Outskirts',
        latitude: 17.2403,
        longitude: 78.4294,
        areaSize: 10,
        soilType: 'Alluvial',
        irrigationMethod: 'Drip',
        primaryCrop: 'Rice',
        establishedDate: new Date('2024-04-01'),
        status: 'active',
      },
      {
        owner: ravi._id,
        name: 'Deccan Groundnut Plot',
        location: 'Shamshabad Lane 2, Hyderabad',
        latitude: 17.255,
        longitude: 78.442,
        areaSize: 3.5,
        soilType: 'Loamy',
        irrigationMethod: 'Sprinkler',
        primaryCrop: 'Groundnut',
        establishedDate: new Date('2024-06-04'),
        status: 'active',
      },
      {
        owner: ravi._id,
        name: 'Sunrise Protected Vegetable Block',
        location: 'Medchal Agro Zone, Hyderabad',
        latitude: 17.6297,
        longitude: 78.4814,
        areaSize: 2.2,
        soilType: 'Sandy',
        irrigationMethod: 'Drip',
        primaryCrop: 'Tomatoes',
        establishedDate: new Date('2025-01-15'),
        status: 'active',
      },
      {
        owner: sita._id,
        name: 'Kakatiya Golden Wheat Estate',
        location: 'Warangal Rural District',
        latitude: 17.9689,
        longitude: 79.5941,
        areaSize: 6.5,
        soilType: 'Black Cotton',
        irrigationMethod: 'Drip',
        primaryCrop: 'Wheat',
        establishedDate: new Date('2024-10-12'),
        status: 'active',
      },
    ]);

    // 4. Crops with treatments
    await Crop.insertMany([
      {
        farmer: ravi._id,
        farm: riceFarm._id,
        cropName: 'Rice',
        variety: 'Pusa Basmati 1121',
        cropType: 'Cereal',
        quantity: 6,
        unit: 'acres',
        growthStage: 'Flowering',
        healthStatus: 'Healthy',
        plantedDate: new Date('2026-07-05'),
        estimatedHarvestDate: new Date('2026-11-25'),
        expectedYieldKg: 13200,
        actualYieldKg: 12450,
        treatmentsApplied: [
          {
            date: new Date('2026-08-02'),
            type: 'Fertilizer',
            product: 'Neem-Coated Urea (46% N)',
            dosage: '45 kg/acre',
            notes: 'Split basal + active tillering top-dress',
          },
          {
            date: new Date('2026-09-14'),
            type: 'Pesticide',
            product: 'Tricyclazole 75% WP',
            dosage: '0.6 g/L foliar spray',
            notes: 'Preventive blast shield after humid spell',
          },
        ],
      },
      {
        farmer: ravi._id,
        farm: groundnutFarm._id,
        cropName: 'Groundnut',
        variety: 'Kadiri-6 High Yield',
        cropType: 'Oilseed',
        quantity: 3.5,
        unit: 'acres',
        growthStage: 'Maturation',
        healthStatus: 'Healthy',
        plantedDate: new Date('2026-06-18'),
        estimatedHarvestDate: new Date('2026-10-28'),
        expectedYieldKg: 4200,
        actualYieldKg: 3980,
        treatmentsApplied: [
          {
            date: new Date('2026-08-10'),
            type: 'Soil Amendment',
            product: 'Agricultural Gypsum',
            dosage: '180 kg/acre',
            notes: 'Applied at pegging stage for dense pod filling',
          },
        ],
      },
      {
        farmer: ravi._id,
        farm: vegetableFarm._id,
        cropName: 'Tomatoes',
        variety: 'Arka Rakshak F1',
        cropType: 'Vegetable',
        quantity: 2.2,
        unit: 'acres',
        growthStage: 'Vegetative',
        healthStatus: 'At Risk',
        plantedDate: new Date('2026-09-20'),
        estimatedHarvestDate: new Date('2026-12-22'),
        expectedYieldKg: 9600,
        actualYieldKg: 0,
        treatmentsApplied: [
          {
            date: new Date('2026-10-08'),
            type: 'Irrigation',
            product: 'Drip Fertigation NPK 19-19-19',
            dosage: '5 kg/acre via venturi',
            notes: 'Early morning 45-min fertigation pulse',
          },
        ],
      },
      {
        farmer: sita._id,
        farm: warangalFarm._id,
        cropName: 'Wheat',
        variety: 'HD-3226 Pusa Yashasvi',
        cropType: 'Cereal',
        quantity: 6.5,
        unit: 'acres',
        growthStage: 'Germination',
        healthStatus: 'Healthy',
        plantedDate: new Date('2026-11-04'),
        estimatedHarvestDate: new Date('2027-03-28'),
        expectedYieldKg: 14800,
        actualYieldKg: 0,
        treatmentsApplied: [
          {
            date: new Date('2026-11-04'),
            type: 'Fertilizer',
            product: 'DAP 18-46-0 Basal',
            dosage: '50 kg/acre',
            notes: 'Drilled at sowing time',
          },
        ],
      },
      {
        farmer: ravi._id,
        farm: riceFarm._id,
        cropName: 'Maize',
        variety: 'DHM-117 Hybrid',
        cropType: 'Cereal',
        quantity: 4,
        unit: 'acres',
        growthStage: 'Harvested',
        healthStatus: 'Healthy',
        plantedDate: new Date('2026-03-10'),
        estimatedHarvestDate: new Date('2026-07-02'),
        expectedYieldKg: 9200,
        actualYieldKg: 9540,
        treatmentsApplied: [
          {
            date: new Date('2026-04-22'),
            type: 'Pesticide',
            product: 'Emamectin Benzoate 5% SG',
            dosage: '0.4 g/L whorl spray',
            notes: 'Controlled early Fall Armyworm sighting',
          },
        ],
      },
    ]);

    // 5. Soil Health Reports via Agro-Advisory Engine
    const soilInputs = [
      {
        farmer: ravi._id,
        farm: riceFarm,
        cropName: 'Rice',
        ph: 6.4,
        moisture: 68,
        nitrogen: 82,
        phosphorus: 42,
        potassium: 50,
        organicCarbon: 0.78,
        reviewedBy: expert._id,
        expertNote: 'Strong alluvial fertility. Apply 1 split Urea dose before panicle initiation and maintain AWD moisture.',
      },
      {
        farmer: ravi._id,
        farm: vegetableFarm,
        cropName: 'Tomatoes',
        ph: 5.5,
        moisture: 36,
        nitrogen: 58,
        phosphorus: 30,
        potassium: 44,
        organicCarbon: 0.52,
        reviewedBy: expert._id,
        expertNote: 'Slightly acidic root zone and low moisture. Incorporate agricultural lime + shift to dawn/dusk drip pulses.',
      },
      {
        farmer: ravi._id,
        farm: groundnutFarm,
        cropName: 'Groundnut',
        ph: 6.6,
        moisture: 52,
        nitrogen: 34,
        phosphorus: 48,
        potassium: 46,
        organicCarbon: 0.81,
        reviewedBy: null,
        expertNote: '',
      },
      {
        farmer: sita._id,
        farm: warangalFarm,
        cropName: 'Wheat',
        ph: 7.4,
        moisture: 48,
        nitrogen: 75,
        phosphorus: 38,
        potassium: 42,
        organicCarbon: 0.65,
        reviewedBy: null,
        expertNote: '',
      },
    ];

    for (const s of soilInputs) {
      const evalRes = evaluateSoilAndCrop({
        ph: s.ph,
        moisture: s.moisture,
        nitrogen: s.nitrogen,
        phosphorus: s.phosphorus,
        potassium: s.potassium,
        organicCarbon: s.organicCarbon,
        areaSize: s.farm.areaSize,
        cropGuide: guideMap.get(s.cropName.toLowerCase()),
        weather: { precipitationMm: 2.0, temperature: 30, humidity: 58 },
      });

      await SoilReport.create({
        farmer: s.farmer,
        farm: s.farm._id,
        cropName: s.cropName,
        ph: s.ph,
        moisture: s.moisture,
        nitrogen: s.nitrogen,
        phosphorus: s.phosphorus,
        potassium: s.potassium,
        organicCarbon: s.organicCarbon,
        soilHealthScore: evalRes.soilHealthScore,
        grade: evalRes.grade,
        fertilizerPlan: evalRes.fertilizerPlan,
        irrigationPlan: evalRes.irrigationPlan,
        roiProjection: evalRes.roiProjection,
        reviewedBy: s.reviewedBy,
        expertNote: s.expertNote,
      });
    }

    // 6. Regional Pest Alerts
    await PestAlert.insertMany([
      {
        title: 'Early Blight Humidity Warning in Tomato Plots',
        cropAffected: 'Tomatoes',
        region: 'Medchal & Hyderabad Outskirts',
        severity: 'high',
        symptoms: 'Concentric dark brown rings on lower leaves with rapid yellowing after morning dew.',
        preventiveMeasures: 'Switch from overhead sprinkler to drip lines and prune infected basal leaves.',
        recommendedTreatment: 'Spray Mancozeb 75% WP (2.5 g/L) followed by Copper Oxychloride after 10 days.',
        status: 'active',
        reportedBy: ravi._id,
        verifiedBy: expert._id,
      },
      {
        title: 'Rice Leaf Blast Monitoring Advisory',
        cropAffected: 'Rice',
        region: 'Telangana Canal Belt',
        severity: 'medium',
        symptoms: 'Diamond-shaped grey spots with dark borders appearing on leaf blades.',
        preventiveMeasures: 'Avoid excessive late nitrogen top-dressing and drain standing water periodically.',
        recommendedTreatment: 'Apply Tricyclazole 75% WP at 0.6 g/L during calm evening hours.',
        status: 'monitoring',
        reportedBy: expert._id,
        verifiedBy: expert._id,
      },
      {
        title: 'Fall Armyworm Scouting Alert for Young Maize',
        cropAffected: 'Maize',
        region: 'Warangal & Nalgonda Districts',
        severity: 'critical',
        symptoms: 'Window-pane leaf scraping and moist sawdust frass inside maize leaf whorls.',
        preventiveMeasures: 'Install 5 pheromone traps per acre and inspect 20 plants per diagonal transect.',
        recommendedTreatment: 'Targeted whorl application of Emamectin Benzoate 5% SG (0.4 g/L) or Spinetoram.',
        status: 'active',
        reportedBy: admin._id,
        verifiedBy: expert._id,
      },
      {
        title: 'Tikka Leaf Spot Contained in Groundnut Block',
        cropAffected: 'Groundnut',
        region: 'Shamshabad Cluster',
        severity: 'low',
        symptoms: 'Minor circular brown lesions on older leaflets before harvest.',
        preventiveMeasures: 'Rotate next season with cereal crop and clear crop residue.',
        recommendedTreatment: 'Single prophylactic spray of Tebuconazole 25.9% EC completed.',
        status: 'resolved',
        reportedBy: ravi._id,
        verifiedBy: expert._id,
      },
    ]);

    // 7. Marketplace Products & Services (verified high-availability Unsplash URLs)
    const products = await Product.insertMany([
      {
        name: 'IoT Soil Moisture & pH Probe Sensor',
        category: 'Sensors',
        price: 1290,
        unit: '1 sensor kit',
        stock: 34,
        supplier: 'AgriSense Precision Labs',
        description: 'Rugged waterproof stainless-steel soil probe measuring root-zone moisture %, pH, and temperature for drip automation.',
        imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
        isService: false,
        rating: 4.9,
        createdBy: admin._id,
      },
      {
        name: 'Neem-Coated Urea (46% Nitrogen)',
        category: 'Fertilizers',
        price: 340,
        unit: '45 kg bag',
        stock: 120,
        supplier: 'KrishiFert Cooperative',
        description: 'Slow-release neem-coated nitrogen granules reducing leaching loss by 25% and boosting cereal tillering.',
        imageUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80',
        isService: false,
        rating: 4.7,
        createdBy: admin._id,
      },
      {
        name: 'Arka Rakshak F1 Hybrid Tomato Seeds',
        category: 'Seeds',
        price: 420,
        unit: '10 g pouch (3000 seeds)',
        stock: 85,
        supplier: 'ICAR Certified Seed House',
        description: 'Triple disease-resistant hybrid tomato seeds (Leaf Curl, Bacterial Wilt, Early Blight) yielding up to 75 t/ha.',
        imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
        isService: false,
        rating: 4.9,
        createdBy: admin._id,
      },
      {
        name: 'Pusa Basmati 1121 Certified Seed Pack',
        category: 'Seeds',
        price: 980,
        unit: '10 kg sack',
        stock: 60,
        supplier: 'Deccan Agro Seeds',
        description: 'Extra-long slender aromatic Basmati foundation seed with 95% germination rate and high market value.',
        imageUrl: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=800&q=80',
        isService: false,
        rating: 4.8,
        createdBy: admin._id,
      },
      {
        name: 'Organic Neem Oil 1500 PPM Bio-Pesticide',
        category: 'Pesticides',
        price: 495,
        unit: '1 Liter bottle',
        stock: 72,
        supplier: 'BioShield Green Inputs',
        description: 'Cold-pressed Azadirachtin botanical extract controlling aphids, whiteflies, and mites without harming pollinators.',
        imageUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80',
        isService: false,
        rating: 4.8,
        createdBy: admin._id,
      },
      {
        name: 'Precision Drip Irrigation Starter Kit (1 Acre)',
        category: 'Equipment',
        price: 4850,
        unit: '1 acre complete kit',
        stock: 18,
        supplier: 'JalDrip Micro Systems',
        description: 'Complete inline 16mm drip laterals, venturi fertilizer injector, screen filter, and pressure gauge saving up to 50% water.',
        imageUrl: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80',
        isService: false,
        rating: 4.9,
        createdBy: admin._id,
      },
      {
        name: 'Precision Agri-Drone Spraying Service',
        category: 'Services',
        price: 650,
        unit: 'per acre',
        stock: 40,
        supplier: 'SkyFarm Aero Services',
        description: 'DGCA-certified autonomous drone spraying for uniform micronutrient or fungicide coverage in 10 minutes per acre.',
        imageUrl: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=800&q=80',
        isService: true,
        rating: 4.8,
        createdBy: admin._id,
      },
      {
        name: 'On-Site Agronomist Soil & Crop Consultation',
        category: 'Services',
        price: 750,
        unit: 'per field visit',
        stock: 25,
        supplier: 'AgriTech Expert Network',
        description: '60-minute field visit and digital NPK + irrigation audit by a certified agronomist with custom seasonal roadmap.',
        imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
        isService: true,
        rating: 5.0,
        createdBy: admin._id,
      },
    ]);

    // 8. Seeded Bookings
    await Booking.insertMany([
      {
        bookingCode: 'AGR-2026-A101',
        user: ravi._id,
        product: products[0]._id,
        farm: riceFarm._id,
        customerName: ravi.name,
        customerEmail: ravi.email,
        customerPhone: ravi.phone,
        deliveryAddress: ravi.address,
        quantity: 2,
        unitPrice: products[0].price,
        convenienceFee: 45,
        totalAmount: products[0].price * 2 + 45,
        bookingDate: new Date('2026-10-12'),
        scheduledDate: new Date('2026-10-15'),
        status: 'delivered',
        paymentMethod: 'UPI / Digital Pay',
      },
      {
        bookingCode: 'AGR-2026-B204',
        user: ravi._id,
        product: products[1]._id,
        farm: riceFarm._id,
        customerName: ravi.name,
        customerEmail: ravi.email,
        customerPhone: ravi.phone,
        deliveryAddress: ravi.address,
        quantity: 4,
        unitPrice: products[1].price,
        convenienceFee: 45,
        totalAmount: products[1].price * 4 + 45,
        bookingDate: new Date('2026-11-02'),
        scheduledDate: new Date('2026-11-05'),
        status: 'delivered',
        paymentMethod: 'Kisan Credit Card',
      },
      {
        bookingCode: 'AGR-2026-C309',
        user: ravi._id,
        product: products[2]._id,
        farm: vegetableFarm._id,
        customerName: ravi.name,
        customerEmail: ravi.email,
        customerPhone: ravi.phone,
        deliveryAddress: ravi.address,
        quantity: 2,
        unitPrice: products[2].price,
        convenienceFee: 45,
        totalAmount: products[2].price * 2 + 45,
        bookingDate: new Date('2026-11-28'),
        scheduledDate: new Date('2026-12-01'),
        status: 'on the way',
        paymentMethod: 'UPI / Digital Pay',
      },
      {
        bookingCode: 'AGR-2026-D415',
        user: sita._id,
        product: products[5]._id,
        farm: warangalFarm._id,
        customerName: sita.name,
        customerEmail: sita.email,
        customerPhone: sita.phone,
        deliveryAddress: sita.address,
        quantity: 1,
        unitPrice: products[5].price,
        convenienceFee: 45,
        totalAmount: products[5].price + 45,
        bookingDate: new Date('2026-12-03'),
        scheduledDate: new Date('2026-12-07'),
        status: 'confirmed',
        paymentMethod: 'Kisan Credit Card',
      },
      {
        bookingCode: 'AGR-2026-E522',
        user: ravi._id,
        product: products[6]._id,
        farm: riceFarm._id,
        customerName: ravi.name,
        customerEmail: ravi.email,
        customerPhone: ravi.phone,
        deliveryAddress: ravi.address,
        quantity: 3,
        unitPrice: products[6].price,
        convenienceFee: 45,
        totalAmount: products[6].price * 3 + 45,
        bookingDate: new Date('2026-12-08'),
        scheduledDate: new Date('2026-12-12'),
        status: 'confirmed',
        paymentMethod: 'UPI / Digital Pay',
        notes: 'Schedule drone flight at 07:00 AM before wind picks up',
      },
    ]);

    // 9. Community Forum Posts
    await ForumPost.insertMany([
      {
        author: ravi._id,
        title: 'Best drip irrigation schedule for Arka Rakshak tomatoes in sandy soil?',
        category: 'Irrigation',
        cropTag: 'Tomatoes',
        content: 'My tomato block has 36% soil moisture and afternoon temperatures are touching 33°C. Should I irrigate once in the morning or split into two pulses?',
        upvotes: [sita._id, expert._id],
        isResolved: true,
        replies: [
          {
            author: expert._id,
            content: 'In sandy loam above 32°C, split irrigation works far better: run 35 minutes at 06:30 AM and 25 minutes at 05:00 PM. Add black-silver plastic mulch to cut evaporation by 35% and prevent blossom-end rot.',
            isExpertVerified: true,
          },
          {
            author: sita._id,
            content: 'Splitting the drip pulse helped my summer vegetable plot a lot last season!',
            isExpertVerified: false,
          },
        ],
      },
      {
        author: sita._id,
        title: 'Preventing yellow rust in late-sown Wheat (HD-3226)',
        category: 'Crop Disease',
        cropTag: 'Wheat',
        content: 'Morning fog is increasing in Warangal district. What preventive practices keep yellow rust out before tillering?',
        upvotes: [ravi._id],
        isResolved: true,
        replies: [
          {
            author: expert._id,
            content: 'HD-3226 has good genetic tolerance, but avoid over-applying Urea during humid foggy weeks. Scout shaded field borders twice weekly and keep Propiconazole 25% EC ready if yellow stripes appear.',
            isExpertVerified: true,
          },
        ],
      },
      {
        author: ravi._id,
        title: 'Current mandi price outlook for Pusa Basmati 1121 vs storing 3 weeks?',
        category: 'Market Prices',
        cropTag: 'Rice',
        content: 'Harvesting my 6-acre Basmati block next week. Are farmers getting better realizations selling dry grain (<14% moisture) after 2 weeks of curing?',
        upvotes: [sita._id],
        isResolved: false,
        replies: [],
      },
    ]);

    // 10. Initial Audit Logs
    await AuditLog.insertMany([
      {
        actor: admin._id,
        actorName: admin.name,
        actorRole: admin.role,
        action: 'SYSTEM_SEEDED',
        targetType: 'Platform',
        targetId: 'project5',
        details: 'Initialized AgriTech database with crop encyclopedia, products, farms, soil tests, and pest alerts.',
      },
      {
        actor: expert._id,
        actorName: expert.name,
        actorRole: expert.role,
        action: 'PEST_ALERT_VERIFIED',
        targetType: 'PestAlert',
        targetId: 'Tomatoes',
        details: 'Verified Early Blight high-severity advisory for Medchal & Hyderabad Outskirts.',
      },
    ]);

    console.log('Seed completed successfully!');
    console.log('Demo Accounts:');
    console.log('  Farmer : ravi@agritech.demo / Farmer@123');
    console.log('  Expert : expert@agritech.demo / Expert@123');
    console.log('  Admin  : admin@agritech.demo / Admin@123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seedDatabase();

