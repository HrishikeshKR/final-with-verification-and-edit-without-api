import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Shield, ImageIcon, Fingerprint } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";

const features = [
  {
    icon: ImageIcon,
    title: "AI Image Generation & Editing",
    description: "Create or edit images based on text prompts; uploads can be transformed securely.",
  },
  {
    icon: Shield,
    title: "Invisible Authentication",
    description: "Metadata is encrypted (AES‑256) and embedded via LSB steganography — invisible to the eye.",
  },
  {
    icon: Fingerprint,
    title: "Tamper-Resistant",
    description: "SHA‑256 hashing ensures any modification is detectable. Your provenance, preserved.",
  },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
              <Shield className="w-3.5 h-3.5" />
              AI Image Authentication
            </div>

            <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight text-foreground leading-[1.1] mb-6">
              Generate. Embed.{" "}
              <span className="gradient-text">Authenticate.</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Create AI-generated images with invisible metadata embedded using
              steganography. No visible watermarks — just tamper-resistant provenance.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="gradient-bg text-primary-foreground px-8 rounded-full hover-lift font-medium">
                <Link to="/generate">
                  Start Generating
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </div>
          </motion.div>

          {/* Floating shapes */}
          <div className="relative mt-20 h-48 hidden md:block">
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute left-1/4 top-0 w-20 h-20 rounded-2xl bg-primary/10 rotate-12"
            />
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute right-1/4 top-8 w-16 h-16 rounded-full bg-accent/10"
            />
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute left-1/2 -translate-x-1/2 top-4 w-24 h-24 rounded-3xl bg-primary/5 -rotate-6"
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="pb-24 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
              className="glass-card rounded-2xl p-8 hover-lift"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-6">
        <div className="max-w-5xl mx-auto text-center text-sm text-muted-foreground">
          AuthenAI — AI Image Authentication System
        </div>
      </footer>
    </div>
  );
};

export default Index;
