import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, ShieldCheck, Target, Users, Trophy } from "lucide-react";

export default function AboutPage() {
  return (
    <>
      <Header
        title="About Us"
        description="Learn more about PAWSPORT and the team behind it"
      />
      <div className="flex-1 p-6 space-y-6">
        
        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-gradient-to-br from-brand/10 to-transparent border border-brand/20 backdrop-blur-sm shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Target size={120} className="text-brand" />
            </div>
            <CardContent className="p-8 relative z-10 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-brand/20 flex items-center justify-center border border-brand/30">
                  <Target className="text-brand-light" size={24} />
                </div>
                <h2 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-light to-white">Our Mission</h2>
              </div>
              <p className="text-white/90 text-lg md:text-xl leading-relaxed font-medium">
                To provide a centralized, reliable, and user-friendly platform for tracking household-level pet ownership and anti-rabies vaccination timelines. We aim to empower local health workers and barangay officials with data-driven tools to maintain community safety and ensure strict local regulatory compliance.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-medical-blue/10 to-transparent border border-medical-blue/20 backdrop-blur-sm shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <ShieldCheck size={120} className="text-medical-blue" />
            </div>
            <CardContent className="p-8 relative z-10 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-medical-blue/20 flex items-center justify-center border border-medical-blue/30">
                  <ShieldCheck className="text-medical-blue-light" size={24} />
                </div>
                <h2 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-medical-blue-light to-white">Our Vision</h2>
              </div>
              <p className="text-white/90 text-lg md:text-xl leading-relaxed font-medium">
                A rabies-free and pet-friendly Barangay Carmona where every household takes proactive responsibility for their pets' health. We envision a future where technology bridges the gap between public health initiatives and community participation, creating a safer environment for both humans and animals.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Program Accomplishments */}
        <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                <Trophy className="text-amber-400" size={20} />
              </div>
              <h2 className="text-xl font-bold text-white/90">Program Accomplishments</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white/5 border border-white/10 p-5 rounded-xl text-center space-y-2 hover:bg-white/10 transition-colors">
                <h3 className="text-4xl font-extrabold text-brand-light">2,500+</h3>
                <p className="text-sm font-medium text-white/60 uppercase tracking-wider">Registered Pets</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-5 rounded-xl text-center space-y-2 hover:bg-white/10 transition-colors">
                <h3 className="text-4xl font-extrabold text-medical-blue-light">100%</h3>
                <p className="text-sm font-medium text-white/60 uppercase tracking-wider">Vaccination Traceability</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-5 rounded-xl text-center space-y-2 hover:bg-white/10 transition-colors">
                <h3 className="text-4xl font-extrabold text-amber-400">0</h3>
                <p className="text-sm font-medium text-white/60 uppercase tracking-wider">Rabies Cases Since 2024</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* The Team */}
        <Card className="bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                <Users className="text-purple-400" size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white/90">Meet the Team</h2>
                <p className="text-sm text-white/50">Made with <Heart size={12} className="inline text-red-400 mx-1" fill="currentColor" /> by BSCOE 4-3P</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { name: "Hendrix Justine L. Llarinas", image: "/LLARINAS.png" },
                { name: "Katrice Yvan V. Noval", image: "/NOVAL.png" },
                { name: "Carl Patrick M. Ragas", image: "/RAGAS.png" },
                { name: "Kyle Francis B. Trapal", image: "/TRAPAL.png" }
              ].map((member) => (
                <div key={member.name} className="bg-white/5 border border-white/10 p-4 rounded-xl flex flex-col items-center text-center space-y-3 hover:bg-white/10 transition-colors">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand/40 to-medical-blue/40 border-2 border-white/10 flex items-center justify-center shadow-inner overflow-hidden relative">
                    <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white/90 text-sm">{member.name}</h4>
                    <Badge variant="outline" className="mt-2 bg-white/5 border-white/10 text-white/60 text-[10px]">Developer</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>
    </>
  );
}
