import Airport from './models/Airport';
import Search from './models/Search';
import Flight from './models/Flight';
import { connectDB } from './config/db';

export async function seedDatabase(force: boolean = false): Promise<void> {
  const airportCount = await Airport.countDocuments();
  if (airportCount > 0 && !force) {
    console.log(`ℹ️ Database already seeded with ${airportCount} airports. Skipping initial seed.`);
    return;
  }

  console.log('🌱 Seeding Flight Search Database with sample airports, searches, and flights...');

  if (force) {
    await Flight.deleteMany({});
    await Search.deleteMany({});
    await Airport.deleteMany({});
    console.log('🧹 Cleared existing database records.');
  }

  // 1. Seed Indian & Hub Airports
  const airportsData = [
    { iata_code: 'MAA', name: 'Chennai International Airport', city: 'Chennai', country: 'India' },
    { iata_code: 'DEL', name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'India' },
    { iata_code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', country: 'India' },
    { iata_code: 'BLR', name: 'Kempegowda International Airport', city: 'Bengaluru', country: 'India' },
    { iata_code: 'HYD', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'India' },
    { iata_code: 'COK', name: 'Cochin International Airport', city: 'Kochi', country: 'India' },
    { iata_code: 'CCU', name: 'Netaji Subhash Chandra Bose International Airport', city: 'Kolkata', country: 'India' },
    { iata_code: 'PNQ', name: 'Pune International Airport', city: 'Pune', country: 'India' },
    { iata_code: 'GOI', name: 'Dabolim Airport', city: 'Goa', country: 'India' },
    { iata_code: 'AMD', name: 'Sardar Vallabhbhai Patel International Airport', city: 'Ahmedabad', country: 'India' },
    { iata_code: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'UAE' },
    { iata_code: 'SIN', name: 'Singapore Changi Airport', city: 'Singapore', country: 'Singapore' },
  ];

  const airportDocs = await Airport.insertMany(airportsData);
  const airportMap = new Map<string, any>(airportDocs.map((a) => [a.iata_code, a]));

  // 2. Seed Realistic Searches
  const sampleSearches = [
    {
      source: 'MAA',
      dest: 'DEL',
      date: '2026-09-15',
      flights: [
        {
          airline: 'IndiGo',
          flight_number: '6E-204',
          depH: 6,
          depM: 30,
          duration: 170,
          price: 5200,
          stops: 0,
          aircraft: 'Airbus A321neo',
        },
        {
          airline: 'Air India',
          flight_number: 'AI-440',
          depH: 9,
          depM: 15,
          duration: 165,
          price: 5850,
          stops: 0,
          aircraft: 'Airbus A320neo',
        },
        {
          airline: 'Vistara',
          flight_number: 'UK-832',
          depH: 14,
          depM: 45,
          duration: 175,
          price: 6400,
          stops: 0,
          aircraft: 'Airbus A321neo',
        },
        {
          airline: 'SpiceJet',
          flight_number: 'SG-108',
          depH: 19,
          depM: 20,
          duration: 180,
          price: 4650,
          stops: 0,
          aircraft: 'Boeing 737 MAX',
        },
        {
          airline: 'Akasa Air',
          flight_number: 'QP-132',
          depH: 21,
          depM: 50,
          duration: 170,
          price: 4400,
          stops: 0,
          aircraft: 'Boeing 737 MAX 8',
        },
      ],
    },
    {
      source: 'BLR',
      dest: 'BOM',
      date: '2026-09-18',
      flights: [
        {
          airline: 'IndiGo',
          flight_number: '6E-344',
          depH: 7,
          depM: 0,
          duration: 105,
          price: 3600,
          stops: 0,
          aircraft: 'Airbus A320neo',
        },
        {
          airline: 'Akasa Air',
          flight_number: 'QP-1102',
          depH: 10,
          depM: 30,
          duration: 110,
          price: 3250,
          stops: 0,
          aircraft: 'Boeing 737 MAX',
        },
        {
          airline: 'Air India',
          flight_number: 'AI-608',
          depH: 16,
          depM: 15,
          duration: 100,
          price: 4300,
          stops: 0,
          aircraft: 'Airbus A320',
        },
        {
          airline: 'Vistara',
          flight_number: 'UK-854',
          depH: 20,
          depM: 10,
          duration: 105,
          price: 4900,
          stops: 0,
          aircraft: 'Airbus A320neo',
        },
      ],
    },
    {
      source: 'HYD',
      dest: 'MAA',
      date: '2026-09-20',
      flights: [
        {
          airline: 'IndiGo',
          flight_number: '6E-551',
          depH: 8,
          depM: 10,
          duration: 75,
          price: 2950,
          stops: 0,
          aircraft: 'ATR 72-600',
        },
        {
          airline: 'Air India',
          flight_number: 'AI-542',
          depH: 13,
          depM: 40,
          duration: 80,
          price: 3400,
          stops: 0,
          aircraft: 'Airbus A319',
        },
        {
          airline: 'SpiceJet',
          flight_number: 'SG-324',
          depH: 18,
          depM: 25,
          duration: 75,
          price: 2800,
          stops: 0,
          aircraft: 'Bombardier Q400',
        },
      ],
    },
    {
      source: 'DEL',
      dest: 'BLR',
      date: '2026-09-22',
      flights: [
        {
          airline: 'Vistara',
          flight_number: 'UK-815',
          depH: 6,
          depM: 0,
          duration: 175,
          price: 6100,
          stops: 0,
          aircraft: 'Airbus A321neo',
        },
        {
          airline: 'IndiGo',
          flight_number: '6E-2134',
          depH: 11,
          depM: 15,
          duration: 170,
          price: 5400,
          stops: 0,
          aircraft: 'Airbus A321neo',
        },
        {
          airline: 'Akasa Air',
          flight_number: 'QP-1412',
          depH: 17,
          depM: 30,
          duration: 180,
          price: 4950,
          stops: 0,
          aircraft: 'Boeing 737 MAX 8',
        },
      ],
    },
    {
      source: 'BOM',
      dest: 'GOI',
      date: '2026-09-25',
      flights: [
        {
          airline: 'IndiGo',
          flight_number: '6E-412',
          depH: 9,
          depM: 0,
          duration: 70,
          price: 2850,
          stops: 0,
          aircraft: 'Airbus A320neo',
        },
        {
          airline: 'Air India',
          flight_number: 'AI-661',
          depH: 15,
          depM: 20,
          duration: 75,
          price: 3300,
          stops: 0,
          aircraft: 'Airbus A320',
        },
      ],
    },
  ];

  let totalCreatedFlights = 0;

  for (const s of sampleSearches) {
    const src = airportMap.get(s.source);
    const dest = airportMap.get(s.dest);

    if (src && dest) {
      const searchDoc = await Search.create({
        source_airport_id: src._id,
        destination_airport_id: dest._id,
        travel_date: s.date,
        search_timestamp: new Date(),
      });

      const flightInserts = s.flights.map((f) => {
        const depTime = new Date(`${s.date}T00:00:00.000Z`);
        depTime.setUTCHours(f.depH, f.depM, 0, 0);

        const arrTime = new Date(depTime.getTime() + f.duration * 60 * 1000);

        return {
          search_id: searchDoc._id,
          flight_number: f.flight_number,
          airline: f.airline,
          departure_airport: s.source,
          arrival_airport: s.dest,
          departure_time: depTime,
          arrival_time: arrTime,
          duration_minutes: f.duration,
          price: f.price,
          stops: f.stops,
          aircraft: f.aircraft,
        };
      });

      await Flight.insertMany(flightInserts);
      totalCreatedFlights += flightInserts.length;
    }
  }

  console.log(`✅ Database seeded successfully: ${airportDocs.length} airports, ${sampleSearches.length} searches, ${totalCreatedFlights} flights.`);
}

// Standalone execution if run via tsx server/seed.ts
if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase(true);
      process.exit(0);
    } catch (err) {
      console.error('Seed script error:', err);
      process.exit(1);
    }
  })();
}
