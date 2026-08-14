import { useState } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Brain, BookOpen, Target, Sparkles, TrendingUp, Flame } from 'lucide-react';
import { VisualAICore, FloatingWidget, BackgroundParticles } from '@/components/ui/AuthVisuals';
import Aurora from '@/components/ui/Aurora';
import SpotlightCard from '@/components/ui/SpotlightCard';
import { cn } from '@/lib/utils';

const MotionButton = motion(Button);

const LoadingDots = () => (
  <span className="flex gap-1 items-center justify-center h-full">
    <span className="h-1.5 w-1.5 rounded-full bg-current animate-bounce" />
    <span className="h-1.5 w-1.5 rounded-full bg-current animate-bounce" style={{ animationDelay: '0.15s' }} />
    <span className="h-1.5 w-1.5 rounded-full bg-current animate-bounce" style={{ animationDelay: '0.3s' }} />
  </span>
);

const ShineSweep = () => (
  <motion.div
    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full pointer-events-none"
    animate={{ x: ['100%', '-100%'] }}
    transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
  />
);

export default function Auth() {
  const {
    user,
    signIn,
    signUp
  } = useAuth();
  const {
    theme
  } = useTheme();
  const [isLoading, setIsLoading] = useState(false);

  // Get current effective theme
  const currentTheme = theme === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light' : theme;

  // 3D Perspective Tilt for Login Card
  const cardX = useMotionValue(0);
  const cardY = useMotionValue(0);
  const tiltX = useTransform(cardY, [-300, 300], [3, -3]);
  const tiltY = useTransform(cardX, [-300, 300], [-3, 3]);
  const cardRotateX = useSpring(tiltX, { stiffness: 120, damping: 20 });
  const cardRotateY = useSpring(tiltY, { stiffness: 120, damping: 20 });

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    cardX.set(e.clientX - rect.left - width / 2);
    cardY.set(e.clientY - rect.top - height / 2);
  };

  const handleCardMouseLeave = () => {
    cardX.set(0);
    cardY.set(0);
  };

  // Redirect if already authenticated
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    await signIn(email, password);
    setIsLoading(false);
  };
  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const fullName = formData.get('fullName') as string;
    await signUp(email, password, fullName);
    setIsLoading(false);
  };
  return <div className={cn("min-h-screen flex items-center justify-center p-4 relative overflow-hidden", currentTheme === 'light' ? "bg-gradient-to-br from-gray-900 to-black" : "bg-gradient-subtle")} style={currentTheme === 'light' ? {
    backgroundImage: `
        radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 1px, transparent 1px),
        radial-gradient(circle at 75% 75%, rgba(255,255,255,0.05) 1px, transparent 1px)
      `,
    backgroundSize: '20px 20px, 40px 40px'
  } : {}}>
      {/* Aurora Background */}
      <div className="fixed inset-0 w-full h-full z-0">
        <Aurora colorStops={currentTheme === 'light' ? ["#60A5FA", "#34D399", "#F87171"] // Light blue, green, red
      : ["#3A29FF", "#29FF6A", "#FF4A5A"] // Dark colors
      } blend={currentTheme === 'light' ? 0.3 : 0.5} amplitude={1.0} speed={0.5} />
      </div>

      {/* Custom Particle background */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <BackgroundParticles />
      </div>

      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center relative z-10">
        {/* Left Side: Animated Learning Visualization */}
        <div className="relative w-full lg:col-span-1 flex flex-col items-center lg:items-start justify-center min-h-[380px] lg:min-h-[500px]">
          <div className="absolute top-0 left-0 hidden lg:block">
            <div className="flex items-center gap-2">
              <img src="/favicon.ico" alt="Intelearn Logo" className="w-8 h-8 object-contain" />
              <h1 className={cn("text-xl font-bold", currentTheme === 'light' ? "text-black" : "text-foreground")}>Intelearn</h1>
            </div>
            <span className="mt-3 block text-[9.5px] font-bold tracking-[0.25em] text-primary-400 uppercase">
              YOUR LEARNING, REIMAGINED.
            </span>
          </div>

          <div className="w-full flex flex-col items-center justify-center mt-12 lg:mt-0">
            {/* Visual core */}
            <VisualAICore authState={isLoading ? 'submitting' : 'idle'} />

            {/* Micro floating info widgets */}
            <div className="mt-4 flex flex-wrap justify-center gap-3 max-w-md">
              <FloatingWidget label="12 concepts mastered" icon={Brain} delay={0.2} />
              <FloatingWidget label="7 day streak" icon={Flame} delay={0.4} />
              <FloatingWidget label="82% retention" icon={TrendingUp} delay={0.6} />
              <FloatingWidget label="AI Coach: Ready" icon={Sparkles} delay={0.8} />
            </div>
          </div>
        </div>

        {/* Right side - Auth form */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md mx-auto"
        >
          <motion.div
            onMouseMove={handleCardMouseMove}
            onMouseLeave={handleCardMouseLeave}
            style={{ rotateX: cardRotateX, rotateY: cardRotateY, transformStyle: 'preserve-3d' }}
          >
          <SpotlightCard className="custom-spotlight-card" spotlightColor={currentTheme === 'light' ? "rgba(96, 165, 250, 0.2)" : "rgba(0, 229, 255, 0.2)"}>
            <Card className={cn("shadow-elegant border-0 backdrop-blur-sm bg-transparent")}>
            <CardHeader className="text-center">
              <div className="flex items-center gap-3 justify-center mb-2 lg:hidden">
                <img src="/favicon.ico" alt="Intelearn Logo" className="w-12 h-12 object-contain" />
                <CardTitle className="text-2xl">Intelearn</CardTitle>
              </div>
              <CardTitle className="text-xl hidden lg:block">Welcome</CardTitle>
            </CardHeader>

            <CardContent>
              <Tabs defaultValue="signin" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="signin" className="border border-black">Sign In</TabsTrigger>
                  <TabsTrigger value="signup" className="border border-black">Sign Up</TabsTrigger>
                </TabsList>

                <TabsContent value="signin">
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signin-email">Email</Label>
                      <Input id="signin-email" name="email" type="email" placeholder="Enter your email" required className="w-full" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="signin-password">Password</Label>
                      <Input id="signin-password" name="password" type="password" placeholder="Enter your password" required className="w-full" />
                    </div>

                    <MotionButton 
                      whileHover={{ scale: 1.02 }} 
                      whileTap={{ scale: 0.98 }} 
                      type="submit" 
                      className={cn("w-full relative overflow-hidden transition-all duration-300", currentTheme === 'light' ? "bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/25 text-white" : "bg-gradient-primary hover:shadow-glow")} 
                      disabled={isLoading}
                    >
                      <ShineSweep />
                      {isLoading ? <LoadingDots /> : (
                        <span className="flex items-center justify-center gap-1.5">
                          Sign In
                          <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>→</motion.span>
                        </span>
                      )}
                    </MotionButton>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <form onSubmit={handleSignUp} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signup-name">Full Name</Label>
                      <Input id="signup-name" name="fullName" type="text" placeholder="Enter your full name" required className="w-full" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-email">Email</Label>
                      <Input id="signup-email" name="email" type="email" placeholder="Enter your email" required className="w-full" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Password</Label>
                      <Input id="signup-password" name="password" type="password" placeholder="Create a password" required minLength={6} className="w-full" />
                    </div>

                    <MotionButton 
                      whileHover={{ scale: 1.02 }} 
                      whileTap={{ scale: 0.98 }} 
                      type="submit" 
                      className={cn("w-full relative overflow-hidden transition-all duration-300", currentTheme === 'light' ? "bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/25 text-white" : "bg-gradient-primary hover:shadow-glow")} 
                      disabled={isLoading}
                    >
                      <ShineSweep />
                      {isLoading ? <LoadingDots /> : (
                        <span className="flex items-center justify-center gap-1.5">
                          Create Account
                          <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>→</motion.span>
                        </span>
                      )}
                    </MotionButton>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
          </SpotlightCard>
          </motion.div>

          <p className="text-center mt-4 text-red-400 text-sm font-medium">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </motion.div>
      </div>
    </div>;
}
