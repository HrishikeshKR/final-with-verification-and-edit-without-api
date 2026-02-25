import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Download, Loader2, User, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import {
  encodeMetadata,
  loadImageUrlToCanvas,
  type ImageMetadata,
} from "@/lib/steganography";
import { toast } from "@/components/ui/sonner";

const Generate = () => {
  const [userName, setUserName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<ImageMetadata | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleGenerate = async () => {
    if (!userName.trim() || !prompt.trim()) {
      toast.error("Please fill in both fields.");
      return;
    }

    setLoading(true);
    setResultUrl(null);
    setMetadata(null);

    try {
      // Use a placeholder image generation approach
      // Generate a colorful abstract image on canvas based on the prompt
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext("2d")!;

      // Create a generative art piece based on prompt hash
      const hash = Array.from(prompt).reduce((a, c) => a + c.charCodeAt(0), 0);
      const hue1 = hash % 360;
      const hue2 = (hash * 7) % 360;
      const hue3 = (hash * 13) % 360;

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, `hsl(${hue1}, 60%, 85%)`);
      grad.addColorStop(0.5, `hsl(${hue2}, 50%, 90%)`);
      grad.addColorStop(1, `hsl(${hue3}, 65%, 80%)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Draw generative shapes
      for (let i = 0; i < 20; i++) {
        const x = ((hash * (i + 1) * 37) % 512);
        const y = ((hash * (i + 1) * 53) % 512);
        const r = 20 + ((hash * (i + 1)) % 60);
        const hue = (hue1 + i * 18) % 360;

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${hue}, 70%, 70%, 0.4)`;
        ctx.fill();
      }

      // Add flowing curves
      for (let j = 0; j < 5; j++) {
        ctx.beginPath();
        ctx.strokeStyle = `hsla(${(hue2 + j * 40) % 360}, 60%, 60%, 0.3)`;
        ctx.lineWidth = 2 + (j % 3);
        const startY = ((hash * (j + 3)) % 400) + 50;
        ctx.moveTo(0, startY);
        for (let x = 0; x <= 512; x += 10) {
          const y = startY + Math.sin((x + j * 50) / (40 + j * 10)) * (30 + j * 15);
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Prompt text overlay
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(20, 440, 472, 52);
      ctx.fillStyle = `hsl(${hue1}, 40%, 30%)`;
      ctx.font = "14px 'Space Grotesk', sans-serif";
      ctx.fillText(`"${prompt.slice(0, 60)}${prompt.length > 60 ? '…' : ''}"`, 32, 465);
      ctx.font = "11px 'Inter', sans-serif";
      ctx.fillStyle = `hsl(${hue1}, 20%, 50%)`;
      ctx.fillText(`by ${userName}`, 32, 482);

      // Now embed metadata via steganography
      const meta: ImageMetadata = {
        userName: userName.trim(),
        prompt: prompt.trim(),
        aiModel: "AuthenAI Generative Canvas v1",
        timestamp: new Date().toISOString(),
      };

      encodeMetadata(canvas, meta);
      setMetadata(meta);

      // Convert canvas to blob URL
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          setResultUrl(url);
          canvasRef.current = canvas;
        }
      }, "image/png");

      toast.success("Image generated with embedded metadata!");
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong generating the image.");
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
                  <User className="w-4 h-4 text-primary" /> Your Name
                </Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="rounded-xl bg-background/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prompt" className="flex items-center gap-2 text-sm font-medium">
                  <Type className="w-4 h-4 text-primary" /> Text Prompt
                </Label>
                <Input
                  id="prompt"
                  placeholder="A serene mountain landscape at sunset..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="rounded-xl bg-background/50"
                />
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
