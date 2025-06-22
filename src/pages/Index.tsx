
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, MessageCircle, BookOpen, Target, TrendingUp, Users } from 'lucide-react';
import ChatInterface from '@/components/ChatInterface';

const Index = () => {
  const [showChat, setShowChat] = useState(false);

  if (showChat) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-warm-50 via-peach-50 to-warm-100">
        <div className="h-screen flex flex-col">
          {/* Header */}
          <div className="bg-white border-b border-warm-200 p-4">
            <div className="max-w-4xl mx-auto flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-warm-500 to-peach-500 rounded-full flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">AI Solopreneur Guide</h1>
                  <p className="text-sm text-gray-600">Building your AI journey</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={() => setShowChat(false)}
                className="border-warm-300 text-warm-700 hover:bg-warm-50"
              >
                Back to Home
              </Button>
            </div>
          </div>
          
          {/* Chat Interface */}
          <div className="flex-1">
            <ChatInterface />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-warm-50 via-peach-50 to-warm-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-warm-500/10 to-peach-500/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-warm-500 to-peach-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Build your
              <span className="bg-gradient-to-r from-warm-600 to-peach-600 bg-clip-text text-transparent"> AI Journey</span>
            </h1>
            
            <p className="text-xl text-gray-700 mb-8 max-w-3xl mx-auto leading-relaxed">
              Your personal AI Solopreneur Guide. Get personalized advice on AI skills, career paths, 
              and actionable strategies to thrive as an independent professional.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button 
                onClick={() => setShowChat(true)}
                className="bg-gradient-to-r from-warm-500 to-peach-500 hover:from-warm-600 hover:to-peach-600 text-white px-8 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                Start Your AI Journey
              </Button>
              
              <Button 
                variant="outline"
                className="border-warm-300 text-warm-700 hover:bg-warm-50 px-8 py-4 text-lg"
              >
                <BookOpen className="mr-2 h-5 w-5" />
                Learn More
              </Button>
            </div>

            {/* Feature Badges */}
            <div className="flex flex-wrap justify-center gap-3 mb-16">
              <Badge variant="secondary" className="bg-warm-100 text-warm-800 px-3 py-1">
                <Target className="mr-1 h-3 w-3" />
                Personalized Learning
              </Badge>
              <Badge variant="secondary" className="bg-peach-100 text-peach-800 px-3 py-1">
                <TrendingUp className="mr-1 h-3 w-3" />
                Career Guidance
              </Badge>
              <Badge variant="secondary" className="bg-warm-100 text-warm-800 px-3 py-1">
                <Users className="mr-1 h-3 w-3" />
                Solopreneur Focus
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              What makes us different?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Tailored specifically for solopreneurs ready to leverage AI in their business and career.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-warm-200 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-warm-400 to-warm-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Target className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Personalized AI Learning</h3>
                <p className="text-gray-600">
                  Get customized learning paths based on your industry, skills, and goals as a solopreneur.
                </p>
              </CardContent>
            </Card>

            <Card className="border-peach-200 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-peach-400 to-peach-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Curated Resources</h3>
                <p className="text-gray-600">
                  Discover the best books, courses, and mentors recommended specifically for your AI journey.
                </p>
              </CardContent>
            </Card>

            <Card className="border-warm-200 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-warm-500 to-peach-400 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Actionable Strategies</h3>
                <p className="text-gray-600">
                  Receive step-by-step action plans and concrete strategies you can implement immediately.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to accelerate your AI journey?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of solopreneurs who are already building successful AI-powered businesses.
          </p>
          <Button 
            onClick={() => setShowChat(true)}
            className="bg-gradient-to-r from-warm-500 to-peach-500 hover:from-warm-600 hover:to-peach-600 text-white px-8 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <MessageCircle className="mr-2 h-5 w-5" />
            Start Chatting Now
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center items-center mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-warm-500 to-peach-500 rounded-lg flex items-center justify-center mr-3">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-semibold">AI Solopreneur Guide</span>
          </div>
          <p className="text-gray-400">
            Empowering solopreneurs to build their AI journey with confidence.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
