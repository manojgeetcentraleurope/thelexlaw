import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, GraduationCap, MapPin, Briefcase, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchMentorLawyers, generateWhatsAppLink, formatLawyerName, type Lawyer } from '@/lib/lawyerService';

const choices = [
  {
    emoji: '📝',
    title: 'Quiz Mode',
    description: 'Test your legal knowledge with AI-generated questions',
    features: [
      'Test on IPC, CrPC, CPC sections',
      'Constitutional law quizzes',
      'Evidence Act questions',
      'Contract & Tort law MCQs',
      'Instant feedback & explanations',
    ],
    cta: 'Start Quiz →',
    route: '/chat?as=student&mode=quiz',
    bgColor: 'bg-orange-100',
    btnColor: 'bg-orange-600 hover:bg-orange-700',
    hoverBorder: 'hover:border-orange-500',
    focusRing: 'focus:ring-orange-500',
    ariaLabel: 'Select Quiz Mode to test your legal knowledge',
  },
  {
    emoji: '📚',
    title: 'Study Mode',
    description: 'Get judgment summaries and concept explanations',
    features: [
      'Landmark judgment summaries',
      'Legal concept breakdowns',
      'Case law explanations',
      'Statutory interpretation help',
      'Exam-focused learning',
    ],
    cta: 'Study Now →',
    route: '/chat?as=student&mode=study',
    bgColor: 'bg-green-100',
    btnColor: 'bg-green-600 hover:bg-green-700',
    hoverBorder: 'hover:border-green-500',
    focusRing: 'focus:ring-green-500',
    ariaLabel: 'Select Study Mode for judgment summaries and concept explanations',
  },
  {
    emoji: '🎓',
    title: 'Moot Court Prep',
    description: 'Prepare for moot court competitions and arguments',
    features: [
      'Research legal issues',
      'Argument structuring help',
      'Counter-argument analysis',
      'Memorial drafting guidance',
      'Oral argument practice',
    ],
    cta: 'Prep for Moot →',
    route: '/chat?as=student&mode=moot',
    bgColor: 'bg-blue-100',
    btnColor: 'bg-blue-600 hover:bg-blue-700',
    hoverBorder: 'hover:border-blue-500',
    focusRing: 'focus:ring-blue-500',
    ariaLabel: 'Select Moot Court Prep for competition preparation',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.2 + i * 0.12, duration: 0.5, ease: 'easeOut' as const },
  }),
};

const StudentHub = () => {
  const navigate = useNavigate();
  const [mentors, setMentors] = useState<Lawyer[]>([]);

  useEffect(() => {
    fetchMentorLawyers().then(setMentors);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background"
    >
      <header
        className="sticky top-0 z-50 bg-primary h-16 flex items-center justify-between px-4 md:px-8"
        aria-label="Student hub navigation header"
      >
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-primary-foreground font-medium hover:text-secondary transition-colors focus:ring-2 focus:ring-secondary focus:ring-offset-2 rounded-md px-2 py-1"
          aria-label="Return to homepage"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
        <span className="text-primary-foreground text-sm font-semibold tracking-wide">
          STUDENT LEARNING CENTER 📚
        </span>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12 mt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center mb-12"
        >
          <h1 className="font-bold text-3xl md:text-4xl text-foreground mb-4">
            Student Learning Center
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            How do you want to learn today?
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 items-stretch">
          {choices.map((choice, index) => (
            <motion.div
              key={index}
              custom={index}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              className="flex"
            >
              <Card
                onClick={() => navigate(choice.route)}
                className={`p-6 md:p-8 border-2 border-transparent ${choice.hoverBorder} hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer bg-card rounded-xl active:scale-[0.98] touch-manipulation ${choice.focusRing} focus:ring-2 focus:ring-offset-2 flex flex-col w-full min-h-[400px]`}
                role="button"
                tabIndex={0}
                aria-label={choice.ariaLabel}
                onKeyDown={(e) => e.key === 'Enter' && navigate(choice.route)}
              >
                <div className="text-center">
                  <div className={`w-16 h-16 ${choice.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-6`}>
                    <span className="text-3xl md:text-4xl">{choice.emoji}</span>
                  </div>
                  <h2 className="font-bold text-xl md:text-2xl text-foreground mb-3">
                    {choice.title}
                  </h2>
                  <p className="text-sm md:text-base text-muted-foreground mb-6">
                    {choice.description}
                  </p>
                </div>

                <div className="space-y-2 px-2 mb-auto">
                  {choice.features.map((feature, i) => (
                    <p key={i} className="text-sm text-foreground/80">
                      ✓ {feature}
                    </p>
                  ))}
                </div>

                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(choice.route);
                  }}
                  className={`w-full py-3 min-h-[48px] ${choice.btnColor} text-white rounded-lg font-semibold shadow-md hover:shadow-lg transition-all duration-300 mt-6`}
                >
                  {choice.cta}
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Mentor Lawyers Section */}
        {mentors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-16"
          >
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-4">
                <GraduationCap className="w-4 h-4" />
                Expert Mentors
              </div>
              <h2 className="font-bold text-2xl md:text-3xl text-foreground mb-2">
                Learn from Practicing Advocates
              </h2>
              <p className="text-muted-foreground">
                Get guidance from experienced lawyers who mentor law students
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {mentors.map((mentor) => (
                <Card key={mentor.id} className="p-5 border bg-card hover:shadow-lg transition-all duration-300">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {mentor.profile_image ? (
                        <img src={mentor.profile_image} alt={mentor.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-lg font-bold text-primary">{mentor.name.charAt(0)}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">{formatLawyerName(mentor.name)}</h3>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {mentor.specializations.slice(0, 2).map((s, i) => (
                          <span key={i} className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full capitalize">{s}</span>
                        ))}
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{mentor.city}</span>
                        <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{mentor.experience_years} yrs</span>
                      </div>
                    </div>
                  </div>
                  {mentor.bio && (
                    <p className="text-xs text-muted-foreground mt-3 line-clamp-2 italic">"{mentor.bio}"</p>
                  )}
                  <Button
                    className="w-full mt-4 gap-1.5 bg-green-600 hover:bg-green-700 text-white"
                    size="sm"
                    onClick={() => window.open(generateWhatsAppLink(mentor, 'I am a law student looking for mentorship guidance'), '_blank')}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Get Mentorship
                  </Button>
                </Card>
              ))}
            </div>
          </motion.div>
        )}
      </main>
    </motion.div>
  );
};

export default StudentHub;
