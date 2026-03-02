import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Download, Loader2, User, Type, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import {
  encodeMetadata,
  loadImageToCanvas,
  type ImageMetadata,
} from "@/lib/steganography";
import { generateImageFromPrompt } from "@/lib/imageGeneration";
import { toast } from "@/components/ui/sonner";

const Generate = () => {
  const [userName, setUserName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<string>("");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<ImageMetadata | null>(null);
  const [password, setPassword] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleGenerate = async () => {
    // all fields are mandatory
    if (!userName.trim() || !prompt.trim()) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (!password) {
      toast.error("Please provide an encryption password.");
      return;
    }

    setLoading(true);
    setResultUrl(null);
    setMetadata(null);

    try {
      setGenerationStatus("🎨 Creating a random canvas...");
      
      // Create a random image (prompt is ignored) and return as blob
      const imageBlob = await generateImageFromPrompt(prompt.trim());
      setGenerationStatus("🔐 Encrypting and embedding metadata...");
      
      // Load the generated image onto canvas
      const canvas = await loadImageToCanvas(imageBlob);
      
      const meta: ImageMetadata = {
        userName: userName.trim(),
        prompt: prompt.trim(),
        aiModel: "Random canvas generator",
        timestamp: new Date().toISOString(),
      };

      // Encrypt and embed metadata
      if (!password) {
        throw new Error("Encryption password is required");
      }

      await encodeMetadata(canvas, meta, password);
      setMetadata(meta);
      setGenerationStatus("💾 Processing image...");

      // Convert canvas to blob URL
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          setResultUrl(url);
          canvasRef.current = canvas;
          setGenerationStatus("");
          toast.success("✅ Image generated and authenticated!");
        }
      }, "image/png");
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
        // generic error message - nothing special to report anymore
        toast.error(`Failed to generate image: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!resultUrl) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = `authenai-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-28 pb-16 px-6">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
              Generate Image
            </h1>
            <p className="text-muted-foreground mb-8">
              Create an AI-generated image with invisible embedded metadata.
            </p>

            {/* Form */}
            <div className="glass-card rounded-2xl p-8 space-y-6 mb-8">
                      <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2 text-sm font-medium">
                  <User className="w-4 h-4 text-primary" /> Your Name *
                </Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  required
                  className="rounded-xl bg-background/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prompt" className="flex items-center gap-2 text-sm font-medium">
                  <Type className="w-4 h-4 text-primary" /> Text Prompt *
                </Label>
                <Input
                  id="prompt"
                  placeholder="A serene mountain landscape at sunset..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  required
                  className="rounded-xl bg-background/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2 text-sm font-medium">
                  <Shield className="w-4 h-4 text-primary" /> Encryption Password *
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Choose a passphrase"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="rounded-xl bg-background/50"
                />
                <p className="text-xs text-muted-foreground">
                  You will need the same password to verify or decrypt the metadata later.
                </p>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full gradient-bg text-primary-foreground rounded-xl h-12 font-medium hover-lift"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Image
                  </>
                )}
              </Button>
            </div>

            {/* Loading Overlay */}
            <AnimatePresence>
              {loading && generationStatus && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50"
                >
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="glass-card rounded-2xl p-12 max-w-md w-full mx-4 text-center space-y-6"
                  >
                    <div className="flex justify-center">
                      <div className="relative w-16 h-16">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary border-r-primary"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Sparkles className="w-8 h-8 text-primary" />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-lg font-semibold text-foreground">
                        {generationStatus}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        This typically takes 30-60 seconds. Please wait...
                      </p>
                    </div>
                    <div className="pt-4">
                      <div className="w-full bg-secondary/50 rounded-full h-2 overflow-hidden">
                        <motion.div
                          animate={{ width: ["0%", "100%"] }}
                          transition={{ duration: 45, ease: "easeInOut", repeat: Infinity }}
                          className="h-full gradient-bg"
                        />
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Result */}
            <AnimatePresence>
              {resultUrl && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="glass-card rounded-2xl p-8 space-y-6"
                >
                  <h2 className="font-display text-xl font-semibold text-foreground">
                    Your Authenticated Image
                  </h2>

                  <div className="rounded-xl overflow-hidden soft-shadow">
                    <img
                      src={resultUrl}
                      alt="Generated AI image"
                      className="w-full"
                    />
                  </div>

                  {metadata && (
                    <div className="bg-secondary/50 rounded-xl p-5 space-y-2 text-sm">
                      <p className="font-medium text-foreground mb-3">Embedded Metadata</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="text-muted-foreground">User</span>
                          <p className="font-medium text-foreground">{metadata.userName}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Model</span>
                          <p className="font-medium text-foreground">{metadata.aiModel}</p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-muted-foreground">Prompt</span>
                          <p className="font-medium text-foreground">{metadata.prompt}</p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-muted-foreground">Timestamp</span>
                          <p className="font-medium text-foreground">
                            {new Date(metadata.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={handleDownload}
                    variant="outline"
                    className="w-full rounded-xl h-12 font-medium hover-lift"
                  >
                    <Download className="w-4 h-4" />
                    Download PNG
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Generate;
