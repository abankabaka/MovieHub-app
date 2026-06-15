import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.favorite.deleteMany();
  await prisma.watchHistory.deleteMany();
  await prisma.movie.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  await prisma.advertisement.deleteMany();

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@moviehub.com',
      password: adminPassword,
      name: 'Admin User',
      role: UserRole.ADMIN,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create test user
  const userPassword = await bcrypt.hash('user123', 10);
  const testUser = await prisma.user.create({
    data: {
      email: 'user@moviehub.com',
      password: userPassword,
      name: 'John Doe',
      role: UserRole.USER,
    },
  });
  console.log('✅ Test user created:', testUser.email);

  // Create categories
  const categories = await Promise.all([
    prisma.category.create({
      data: { name: 'Action & Adventure', slug: 'action', description: 'High-octane action and thrilling adventures' },
    }),
    prisma.category.create({
      data: { name: 'Comedy', slug: 'comedy', description: 'Laugh-out-loud comedies and feel-good films' },
    }),
    prisma.category.create({
      data: { name: 'Drama', slug: 'drama', description: 'Powerful dramatic stories and performances' },
    }),
    prisma.category.create({
      data: { name: 'African Cinema', slug: 'african', description: 'The best of African filmmaking and storytelling' },
    }),
    prisma.category.create({
      data: { name: 'Thriller', slug: 'thriller', description: 'Edge-of-your-seat suspense and mystery' },
    }),
    prisma.category.create({
      data: { name: 'Romance', slug: 'romance', description: 'Love stories that touch the heart' },
    }),
  ]);

  const [action, comedy, drama, african, thriller, romance] = categories;
  console.log('✅ Categories created:', categories.length);

  // Sample video URLs (public domain / Creative Commons)
  const sampleVideos = [
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
  ];

  const sampleTrailers = [
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  ];

  // Movie seed data
  const movieData = [
    // --- Action & Adventure ---
    {
      title: 'The Last Warrior',
      description: 'A legendary warrior rises from exile to defend his homeland against an invading empire. Packed with breathtaking fight choreography and stunning landscapes, this epic tale explores honor, sacrifice, and the unbreakable spirit of a people fighting for freedom.',
      year: 2024, rating: 8.5, duration: 142, genre: ['Action', 'Adventure', 'Epic'],
      language: 'English', country: 'Nigeria', categoryId: action.id,
      isFeatured: true, isTrending: true, views: 15420,
    },
    {
      title: 'Shadow Strike',
      description: 'An elite intelligence operative uncovers a global conspiracy that threatens to destabilize an entire continent. Racing against time across multiple cities, she must use every skill in her arsenal to prevent catastrophe.',
      year: 2024, rating: 7.8, duration: 118, genre: ['Action', 'Spy', 'Thriller'],
      language: 'English', country: 'South Africa', categoryId: action.id,
      isTrending: true, views: 12300,
    },
    {
      title: 'Desert Storm',
      description: 'When a peacekeeping mission goes wrong in the Sahara, a small squad of soldiers must survive against impossible odds. A gripping tale of brotherhood, courage, and survival in the world\'s most unforgiving terrain.',
      year: 2023, rating: 7.6, duration: 131, genre: ['Action', 'War', 'Drama'],
      language: 'English', country: 'Kenya', categoryId: action.id,
      views: 8900,
    },
    {
      title: 'Iron Fist Rising',
      description: 'A former underground fighter seeks redemption by training a group of underprivileged youth in martial arts. But when his dark past catches up, he must fight one last time to protect everything he\'s built.',
      year: 2023, rating: 7.3, duration: 108, genre: ['Action', 'Martial Arts', 'Drama'],
      language: 'English', country: 'Ghana', categoryId: action.id,
      views: 6700,
    },

    // --- Comedy ---
    {
      title: 'The Wedding Guest',
      description: 'When three estranged siblings reunite for their mother\'s extravagant wedding, chaos ensues. A hilarious and heartwarming comedy about family dysfunction, unexpected love, and the disasters that bring people together.',
      year: 2024, rating: 8.1, duration: 105, genre: ['Comedy', 'Family', 'Romance'],
      language: 'English', country: 'Nigeria', categoryId: comedy.id,
      isFeatured: true, isTrending: true, views: 18200,
    },
    {
      title: 'Lagos Hustle',
      description: 'Two best friends navigate the chaotic streets of Lagos trying to launch their startup, encountering con artists, eccentric investors, and their own terrible business decisions along the way.',
      year: 2024, rating: 7.9, duration: 98, genre: ['Comedy', 'Adventure'],
      language: 'English', country: 'Nigeria', categoryId: comedy.id,
      isTrending: true, views: 14500,
    },
    {
      title: 'The Family Reunion',
      description: 'A successful city lawyer returns to her small hometown for a family reunion, only to find herself entangled in village politics, matchmaking aunties, and a land dispute that only she can resolve.',
      year: 2023, rating: 7.5, duration: 112, genre: ['Comedy', 'Family'],
      language: 'English', country: 'Uganda', categoryId: comedy.id,
      views: 7800,
    },
    {
      title: 'Double Trouble',
      description: 'Identical twins separated at birth accidentally swap lives — one a street-smart hustler, the other a refined diplomat. Neither is prepared for the other\'s world in this riotous comedy of errors.',
      year: 2023, rating: 7.2, duration: 95, genre: ['Comedy', 'Adventure'],
      language: 'English', country: 'Tanzania', categoryId: comedy.id,
      views: 5600,
    },

    // --- Drama ---
    {
      title: 'The Promise',
      description: 'A powerful and intimate portrait of a young doctor who returns to her war-torn village to rebuild its only hospital. Facing corruption, limited resources, and personal loss, she discovers the true meaning of healing.',
      year: 2024, rating: 8.7, duration: 156, genre: ['Drama', 'Medical'],
      language: 'English', country: 'Rwanda', categoryId: drama.id,
      isFeatured: true, views: 11000,
    },
    {
      title: 'Broken Bridges',
      description: 'After a devastating flood destroys their community, neighbors from different ethnic backgrounds must overcome deep-seated prejudices to rebuild together. A stirring social drama based on true events.',
      year: 2024, rating: 8.3, duration: 138, genre: ['Drama', 'Social'],
      language: 'English', country: 'Mozambique', categoryId: drama.id,
      isTrending: true, views: 9400,
    },
    {
      title: "A Mother's Prayer",
      description: 'When her eldest son is wrongfully imprisoned, a determined mother navigates a labyrinthine justice system to prove his innocence. An emotionally devastating performance that will leave you breathless.',
      year: 2023, rating: 8.5, duration: 127, genre: ['Drama', 'Legal'],
      language: 'English', country: 'South Africa', categoryId: drama.id,
      views: 8100,
    },
    {
      title: 'The Verdict',
      description: 'A brilliant young lawyer takes on her first high-profile case — defending an activist accused of treason. As the trial unfolds, she uncovers a conspiracy that reaches the highest levels of power.',
      year: 2023, rating: 7.9, duration: 145, genre: ['Drama', 'Legal', 'Thriller'],
      language: 'English', country: 'Kenya', categoryId: drama.id,
      views: 6200,
    },

    // --- African Cinema ---
    {
      title: 'Lionheart',
      description: 'A young woman must step up to manage her father\'s struggling transport business in Southeast Nigeria. Navigating a male-dominated industry with wit and determination, she fights to save her family\'s legacy.',
      year: 2024, rating: 8.4, duration: 95, genre: ['Drama', 'Family', 'Business'],
      language: 'English', country: 'Nigeria', categoryId: african.id,
      isFeatured: true, isTrending: true, views: 22000,
    },
    {
      title: 'The Boy Who Harnessed the Wind',
      description: 'Based on a remarkable true story, a 13-year-old boy in Malawi builds a wind turbine to save his village from famine. An inspiring tale of ingenuity, perseverance, and the power of education.',
      year: 2023, rating: 8.8, duration: 113, genre: ['Drama', 'Biography', 'Inspirational'],
      language: 'English', country: 'Malawi', categoryId: african.id,
      isFeatured: true, views: 19500,
    },
    {
      title: 'Vaya',
      description: 'Three strangers from rural South Africa travel to Johannesburg seeking better lives. Their interconnected stories reveal the harsh realities and unexpected beauty of urban migration in modern Africa.',
      year: 2023, rating: 7.8, duration: 100, genre: ['Drama', 'Social'],
      language: 'Zulu', country: 'South Africa', categoryId: african.id,
      views: 7200,
    },
    {
      title: 'Rafiki',
      description: 'Two young women in Nairobi fall in love despite the conservative expectations of their families and community. A bold, vibrant, and deeply moving story about identity and the courage to be yourself.',
      year: 2022, rating: 7.6, duration: 83, genre: ['Drama', 'Romance', 'LGBTQ'],
      language: 'Swahili', country: 'Kenya', categoryId: african.id,
      views: 6800,
    },

    // --- Thriller ---
    {
      title: 'The Night Watch',
      description: 'A security guard at a remote research facility discovers the scientists are conducting terrifying experiments. Trapped overnight with no way to call for help, he must survive until dawn.',
      year: 2024, rating: 8.0, duration: 102, genre: ['Thriller', 'Horror', 'Sci-Fi'],
      language: 'English', country: 'South Africa', categoryId: thriller.id,
      isTrending: true, views: 13800,
    },
    {
      title: 'Dark Passage',
      description: 'A journalist investigating a series of disappearances in a coastal town realizes the trail leads back to the town\'s most powerful family. The deeper she digs, the more dangerous the truth becomes.',
      year: 2024, rating: 7.7, duration: 119, genre: ['Thriller', 'Mystery'],
      language: 'English', country: 'Nigeria', categoryId: thriller.id,
      views: 9100,
    },
    {
      title: 'The Informant',
      description: 'A reformed gang member agrees to help police bring down a criminal empire, but when his cover is compromised, he becomes the target. A taut crime thriller with pulse-pounding tension.',
      year: 2023, rating: 7.5, duration: 110, genre: ['Thriller', 'Crime'],
      language: 'English', country: 'South Africa', categoryId: thriller.id,
      views: 7500,
    },
    {
      title: 'Blind Spot',
      description: 'After a car accident leaves her temporarily blind, a woman begins hearing disturbing conversations through the walls of her hospital room — conversations that suggest someone in the hospital is a killer.',
      year: 2023, rating: 7.8, duration: 96, genre: ['Thriller', 'Psychological'],
      language: 'English', country: 'Ghana', categoryId: thriller.id,
      views: 6300,
    },

    // --- Romance ---
    {
      title: 'Love in Accra',
      description: 'A Ghanaian fashion designer and an American photographer meet by chance in Accra during a vibrant cultural festival. Over one magical week, they discover that love knows no borders.',
      year: 2024, rating: 7.9, duration: 108, genre: ['Romance', 'Drama'],
      language: 'English', country: 'Ghana', categoryId: romance.id,
      isFeatured: true, views: 10200,
    },
    {
      title: 'Two Hearts',
      description: 'Childhood sweethearts reconnect after 15 years when they\'re both assigned to the same humanitarian mission. Old feelings reignite, but they\'ve both changed in ways neither could have imagined.',
      year: 2024, rating: 7.6, duration: 115, genre: ['Romance', 'Drama'],
      language: 'English', country: 'Ethiopia', categoryId: romance.id,
      isTrending: true, views: 8900,
    },
    {
      title: 'The Letter',
      description: 'Set in 1960s colonial East Africa, a forbidden love between a local teacher and a British officer\'s daughter unfolds through secret letters. A sweeping period romance with breathtaking cinematography.',
      year: 2023, rating: 8.2, duration: 135, genre: ['Romance', 'Period', 'Drama'],
      language: 'English', country: 'Kenya', categoryId: romance.id,
      views: 7400,
    },
    {
      title: 'Sunset in Lagos',
      description: 'A tech entrepreneur and a traditional chef clash over plans for a community space in Lagos. As they fight over the future of their neighborhood, unexpected sparks fly between them.',
      year: 2023, rating: 7.4, duration: 101, genre: ['Romance', 'Comedy'],
      language: 'English', country: 'Nigeria', categoryId: romance.id,
      views: 5800,
    },
  ];

  // Create movies with images
  const movies = [];
  for (let i = 0; i < movieData.length; i++) {
    const data = movieData[i];
    const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const movie = await prisma.movie.create({
      data: {
        title: data.title,
        description: data.description,
        thumbnail: `https://picsum.photos/seed/${slug}/300/450`,
        backdrop: `https://picsum.photos/seed/${slug}-backdrop/1920/1080`,
        videoUrl: sampleVideos[i % sampleVideos.length],
        trailerUrl: sampleTrailers[i % sampleTrailers.length],
        year: data.year,
        rating: data.rating,
        duration: data.duration,
        genre: data.genre,
        language: data.language,
        country: data.country,
        categoryId: data.categoryId,
        isFeatured: data.isFeatured || false,
        isTrending: data.isTrending || false,
        views: data.views || 0,
      },
    });
    movies.push(movie);
  }
  console.log('✅ Movies created:', movies.length);

  // Add some favorites and watch history for the test user
  const favoriteMovies = movies.slice(0, 5);
  for (const movie of favoriteMovies) {
    await prisma.favorite.create({
      data: { userId: testUser.id, movieId: movie.id },
    });
  }
  console.log('✅ Favorites created:', favoriteMovies.length);

  const watchMovies = movies.slice(0, 8);
  for (let i = 0; i < watchMovies.length; i++) {
    await prisma.watchHistory.create({
      data: {
        userId: testUser.id,
        movieId: watchMovies[i].id,
        progress: Math.floor(Math.random() * watchMovies[i].duration * 60),
        completed: i < 3,
      },
    });
  }
  console.log('✅ Watch history created:', watchMovies.length);

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📧 Login credentials:');
  console.log('   Admin: admin@moviehub.com / admin123');
  console.log('   User:  user@moviehub.com / user123');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
