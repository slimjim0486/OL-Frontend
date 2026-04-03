// Author profiles for E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness)
// Used by blog posts and author pages for GEO optimization

export const authors = {
  'sarah-chen': {
    id: 'sarah-chen',
    name: 'Sarah Chen',
    title: 'Curriculum Specialist & Education Writer',
    initials: 'SC',
    bio: 'Sarah is a former 4th grade teacher with 12 years of classroom experience across public and international schools. She holds a Master\'s in Curriculum & Instruction from Columbia University Teachers College and has trained over 200 teachers on differentiated instruction strategies. At Orbit Learn, Sarah guides content quality and ensures every AI-generated resource meets the standards real teachers need.',
    shortBio: 'Former 4th grade teacher, 12 years classroom experience, M.Ed. Curriculum & Instruction.',
    expertise: ['lesson planning', 'differentiated instruction', 'curriculum alignment', 'K-8 education', 'standards-based assessment', 'special education collaboration'],
    avatarGradient: 'linear-gradient(135deg, #2D5A4A, #3D7A6A)',
    url: '/authors/sarah-chen',
    schema: {
      '@type': 'Person',
      name: 'Sarah Chen',
      jobTitle: 'Curriculum Specialist & Education Writer',
      description: 'Former 4th grade teacher with 12 years of classroom experience and a Master\'s in Curriculum & Instruction. Guides content quality at Orbit Learn.',
      knowsAbout: ['lesson planning', 'differentiated instruction', 'curriculum alignment', 'K-8 education', 'standards-based assessment'],
      worksFor: {
        '@type': 'Organization',
        name: 'Orbit Learn',
        url: 'https://orbitlearn.app'
      },
      url: 'https://orbitlearn.app/authors/sarah-chen'
    }
  },
  'james-okafor': {
    id: 'james-okafor',
    name: 'Dr. James Okafor',
    title: 'EdTech Researcher & Learning Science Writer',
    initials: 'JO',
    bio: 'Dr. Okafor is an education technology researcher with a Ph.D. in Learning Sciences from Northwestern University. He spent 6 years studying how AI-powered tools affect student learning outcomes and teacher workload. His research has been cited in Education Week and EdSurge. At Orbit Learn, James translates learning science research into practical insights for teachers and parents.',
    shortBio: 'Ph.D. Learning Sciences, EdTech researcher, published in Education Week and EdSurge.',
    expertise: ['AI in education', 'learning science', 'educational technology', 'spaced repetition', 'cognitive load theory', 'teacher productivity research'],
    avatarGradient: 'linear-gradient(135deg, #7B5EA7, #9B7EC7)',
    url: '/authors/james-okafor',
    schema: {
      '@type': 'Person',
      name: 'Dr. James Okafor',
      jobTitle: 'EdTech Researcher & Learning Science Writer',
      description: 'Education technology researcher with a Ph.D. in Learning Sciences. Studies how AI tools affect student learning outcomes and teacher workload.',
      knowsAbout: ['AI in education', 'learning science', 'educational technology', 'spaced repetition', 'cognitive load theory'],
      worksFor: {
        '@type': 'Organization',
        name: 'Orbit Learn',
        url: 'https://orbitlearn.app'
      },
      url: 'https://orbitlearn.app/authors/james-okafor'
    }
  },
  'patricia-mendez': {
    id: 'patricia-mendez',
    name: 'Patricia Mendez',
    title: 'Veteran Teacher & Classroom Innovation Advocate',
    initials: 'PM',
    bio: 'Patricia is a 24-year veteran elementary teacher who has taught 3rd through 6th grade in both Title I and suburban schools. She became Orbit Learn\'s most outspoken advocate after the platform helped her reclaim her weekends from lesson planning. Patricia writes from the trenches — sharing honest stories about the realities of teaching and how technology can (and can\'t) help.',
    shortBio: '24-year veteran teacher, 3rd-6th grade, passionate advocate for teacher work-life balance.',
    expertise: ['classroom management', 'teacher burnout', 'work-life balance', 'elementary education', 'teacher technology adoption', 'veteran teacher perspectives'],
    avatarGradient: 'linear-gradient(135deg, #C75B39, #E07B6B)',
    url: '/authors/patricia-mendez',
    schema: {
      '@type': 'Person',
      name: 'Patricia Mendez',
      jobTitle: 'Veteran Teacher & Classroom Innovation Advocate',
      description: '24-year veteran elementary teacher who writes about the realities of teaching and how technology can help. Teaches 3rd through 6th grade.',
      knowsAbout: ['classroom management', 'teacher burnout', 'elementary education', 'teacher technology adoption'],
      worksFor: {
        '@type': 'Organization',
        name: 'Orbit Learn',
        url: 'https://orbitlearn.app'
      },
      url: 'https://orbitlearn.app/authors/patricia-mendez'
    }
  },
  'orbit-learn-team': {
    id: 'orbit-learn-team',
    name: 'Orbit Learn Team',
    title: 'AI Education Platform',
    initials: 'OL',
    bio: 'The Orbit Learn team is dedicated to making AI-powered education safe, engaging, and effective for students and teachers. We\'re parents, educators, and technologists who believe every child deserves personalized learning and every teacher deserves a smart assistant that actually understands their classroom.',
    shortBio: 'The team behind Orbit Learn — parents, educators, and technologists.',
    expertise: ['AI-powered education', 'personalized learning', 'K-8 curriculum', 'educational technology'],
    avatarGradient: 'linear-gradient(135deg, #2D5A4A, #7BAE7F)',
    url: '/about',
    schema: {
      '@type': 'Organization',
      name: 'Orbit Learn',
      url: 'https://orbitlearn.app'
    }
  }
};

// Helper to get author by name (backward compat with existing author strings)
export function getAuthorByName(name) {
  if (!name) return authors['orbit-learn-team'];
  const normalized = name.toLowerCase().trim();
  if (normalized === 'orbit learn team' || normalized === 'orbit learn teacher team') return authors['orbit-learn-team'];
  if (normalized === 'patricia mendez') return authors['patricia-mendez'];
  if (normalized === 'sarah chen') return authors['sarah-chen'];
  if (normalized === 'dr. james okafor' || normalized === 'james okafor') return authors['james-okafor'];
  return authors['orbit-learn-team'];
}

// Helper to get schema author object (Person or Organization)
export function getAuthorSchema(authorId) {
  const author = authors[authorId] || authors['orbit-learn-team'];
  return author.schema;
}
