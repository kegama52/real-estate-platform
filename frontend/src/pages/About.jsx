import { Link } from 'react-router-dom';

const About = () => {
  const teamMembers = [
    {
      id: 1,
      name: 'Jane Kariuki',
      role: 'Founder & CEO',
      bio: 'Real estate expert with 15+ years of experience in Kenya\'s property market.',
      image: '👩‍💼'
    },
    {
      id: 2,
      name: 'David Mwangi',
      role: 'Head of Technology',
      bio: 'Full-stack developer passionate about solving real estate challenges with tech.',
      image: '👨‍💻'
    },
    {
      id: 3,
      name: 'Sarah Kipchoge',
      role: 'Operations Director',
      bio: 'Expert in managing vast property portfolios across Kenya\'s 47 counties.',
      image: '👩‍💼'
    },
    {
      id: 4,
      name: 'Peter Omondi',
      role: 'Head of Compliance',
      bio: 'Legal expert ensuring all transactions meet Kenyan real estate regulations.',
      image: '👨‍⚖️'
    }
  ];

  const achievements = [
    {
      number: '500+',
      label: 'Properties Listed',
      description: 'Across all 47 Kenyan counties'
    },
    {
      number: '2000+',
      label: 'Verified Agents',
      description: 'Professional real estate agents'
    },
    {
      number: '50K+',
      label: 'Users',
      description: 'Active buyers and sellers'
    },
    {
      number: '24/7',
      label: 'Support',
      description: 'Customer service team'
    }
  ];

  const coreValues = [
    {
      title: 'Transparency',
      description: 'We believe in honest, clear communication about every property and transaction.',
      icon: '🔍'
    },
    {
      title: 'Accessibility',
      description: 'Making real estate opportunities available to everyone, regardless of location.',
      icon: '🌍'
    },
    {
      title: 'Security',
      description: 'Your data and payments are protected with industry-leading security standards.',
      icon: '🔒'
    },
    {
      title: 'Innovation',
      description: 'Constantly improving our platform to make property transactions simpler.',
      icon: '💡'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6">About Real Estate Kenya</h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Transforming Kenya's real estate market by making property transactions transparent, 
            secure, and accessible to everyone across all 47 counties.
          </p>
        </div>
      </section>

      {/* Section 1: The Core Narrative */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center">Our Story</h2>

          {/* Mission Statement */}
          <div className="mb-16 bg-white p-8 rounded-lg shadow-md">
            <h3 className="text-2xl font-bold text-blue-600 mb-4">🎯 Our Mission</h3>
            <p className="text-lg text-gray-700 leading-relaxed">
              To revolutionize Kenya's real estate market by providing a secure, transparent, and 
              user-friendly platform that connects property seekers with verified agents and properties 
              across all 47 counties. We're committed to making property ownership and investment 
              accessible to everyone, from first-time buyers to seasoned investors.
            </p>
          </div>

          {/* Origin Story */}
          <div className="mb-16 bg-white p-8 rounded-lg shadow-md">
            <h3 className="text-2xl font-bold text-blue-600 mb-4">📖 How It Started</h3>
            <p className="text-lg text-gray-700 leading-relaxed mb-4">
              Real Estate Kenya was born from frustration. In 2023, our founder Jane Kariuki struggled 
              to find a reliable way to connect buyers with properties across Kenya's diverse regions. 
              Properties were scattered across different platforms, information was often unreliable, 
              and payments were risky.
            </p>
            <p className="text-lg text-gray-700 leading-relaxed mb-4">
              She thought: "What if there was ONE platform that united Kenya's entire real estate market?"
            </p>
            <p className="text-lg text-gray-700 leading-relaxed">
              That "aha!" moment led to Real Estate Kenya—a platform built specifically for Kenyan realities,
              with support for all 47 counties, secure M-Pesa payments, and a community of verified agents 
              who genuinely care about their clients.
            </p>
          </div>

          {/* Core Values */}
          <div>
            <h3 className="text-2xl font-bold text-blue-600 mb-8 text-center">💎 Our Core Values</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {coreValues.map((value, index) => (
                <div key={index} className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition">
                  <div className="text-4xl mb-3">{value.icon}</div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2">{value.title}</h4>
                  <p className="text-gray-600">{value.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Social Proof */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center">Why You Can Trust Us</h2>

          {/* Achievements */}
          <div className="mb-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {achievements.map((achievement, index) => (
              <div key={index} className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-lg text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">{achievement.number}</div>
                <div className="text-xl font-semibold text-gray-900 mb-2">{achievement.label}</div>
                <div className="text-gray-600">{achievement.description}</div>
              </div>
            ))}
          </div>

          {/* Team Bios */}
          <div className="mb-16">
            <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">Meet Our Team</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {teamMembers.map((member) => (
                <div key={member.id} className="bg-gray-50 p-6 rounded-lg shadow-md hover:shadow-lg transition text-center">
                  <div className="text-6xl mb-4">{member.image}</div>
                  <h4 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h4>
                  <p className="text-blue-600 font-semibold mb-3">{member.role}</p>
                  <p className="text-gray-600">{member.bio}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div>
            <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">What Our Users Say</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-600">
                <p className="text-gray-700 mb-4 italic">
                  "Found my dream home in Nairobi in just 2 weeks. The platform is so easy to use and 
                  I felt completely secure making the M-Pesa payment."
                </p>
                <p className="font-bold text-gray-900">— Moses Kipchoge, Buyer</p>
              </div>

              <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-600">
                <p className="text-gray-700 mb-4 italic">
                  "As an agent, I've listed 50+ properties and closed deals across 5 counties. 
                  The verification process ensures I work with serious buyers only."
                </p>
                <p className="font-bold text-gray-900">— Angela Mwebi, Agent</p>
              </div>

              <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-600">
                <p className="text-gray-700 mb-4 italic">
                  "Investing in properties across Kenya was complicated until I found this platform. 
                  Now I manage my portfolio from one place."
                </p>
                <p className="font-bold text-gray-900">— Victor Ochieng, Investor</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Operational Details */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center">By The Numbers</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {/* Physical Location */}
            <div className="bg-white p-8 rounded-lg shadow-md">
              <h3 className="text-2xl font-bold text-blue-600 mb-4">📍 Our Base</h3>
              <p className="text-gray-700 mb-2">
                <strong>Headquarters:</strong> Nairobi, Kenya
              </p>
              <p className="text-gray-700 mb-2">
                <strong>Coverage:</strong> All 47 Kenyan counties
              </p>
              <p className="text-gray-600 text-sm">
                While we're based in Nairobi, our platform serves the entire nation with localized 
                support for every region.
              </p>
            </div>

            {/* Scale & Growth */}
            <div className="bg-white p-8 rounded-lg shadow-md">
              <h3 className="text-2xl font-bold text-blue-600 mb-4">📈 Our Scale</h3>
              <p className="text-gray-700 mb-2">
                <strong>Founded:</strong> 2023
              </p>
              <p className="text-gray-700 mb-2">
                <strong>Team Size:</strong> 50+ professionals
              </p>
              <p className="text-gray-600 text-sm">
                Growing rapidly while maintaining our commitment to quality service and user 
                security.
              </p>
            </div>

            {/* Security & Compliance */}
            <div className="bg-white p-8 rounded-lg shadow-md">
              <h3 className="text-2xl font-bold text-blue-600 mb-4">🔐 Trust & Safety</h3>
              <p className="text-gray-700 mb-2">
                <strong>Security:</strong> SSL encrypted transactions
              </p>
              <p className="text-gray-700 mb-2">
                <strong>Compliance:</strong> Kenyan data protection laws
              </p>
              <p className="text-gray-600 text-sm">
                All transactions comply with Kenyan regulations and your data is protected 
                with industry standards.
              </p>
            </div>
          </div>

          {/* Contact & Next Steps */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-12 rounded-lg text-center">
            <h3 className="text-3xl font-bold mb-4">Ready to Find Your Next Property?</h3>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of Kenyans who have transformed their real estate journey. 
              Start exploring properties, list your home, or become a verified agent today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/register" 
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-blue-50 transition"
              >
                Get Started
              </Link>
              <Link 
                to="/contact" 
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
              >
                Contact Us
              </Link>
            </div>
          </div>

          {/* Contact Information */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
            <div>
              <h4 className="text-xl font-bold text-gray-900 mb-2">Email</h4>
              <a 
                href="mailto:kevohkevi110@gmail.com"
                className="text-blue-600 hover:underline"
              >
                kevohkevi110@gmail.com
              </a>
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900 mb-2">WhatsApp</h4>
              <a 
                href="https://wa.me/254745481561"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                +254 745 481 561
              </a>
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900 mb-2">Phone</h4>
              <a 
                href="tel:+254745481561"
                className="text-blue-600 hover:underline"
              >
                +254 745 481 561
              </a>
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900 mb-2">Hours</h4>
              <p className="text-gray-600">
                Monday - Friday: 8am - 6pm KST<br/>
                Saturday: 9am - 2pm KST
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
