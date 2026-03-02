import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Download, Loader2, User, Type, ImageIcon, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import {
  encodeMetadata,
  loadImageToCanvas,
  type ImageMetadata,
} from "@/lib/steganography";
import { toast } from "@/components/ui/sonner";

const Edit = () => {
  const [userName, setUserName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [password, setPassword] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<ImageMetadata | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResultUrl(null);
      setMetadata(null);
    }
  };

  const handleEdit = async () => {
    if (!userName.trim() || !prompt.trim()) {
      toast.error("Please fill in both fields.");
      return;
    }
    if (!password) {
      toast.error("Please provide an encryption password.");
      return;
    }
    if (!file) {
      toast.error("Please upload an image to edit.");
      return;
    }

    setLoading(true);
    setResultUrl(null);
    setMetadata(null);

    try {
      const canvas = await loadImageToCanvas(file);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Cannot get canvas context");

      // Simple "edit" effect: overlay prompt-colored gradient
      const hash = Array.from(prompt).reduce((a, c) => a + c.charCodeAt(0), 0);
      const hue = hash % 360;
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, `hsla(${hue}, 80%, 60%, 0.3)`);
      grad.addColorStop(1, `hsla(${(hue + 120) % 360}, 80%, 60%, 0.3)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const meta: ImageMetadata = {
        userName: userName.trim(),
        prompt: prompt.trim(),
        aiModel: "AuthenAI Pic2Pic v1",
        timestamp: new Date().toISOString(),
      };

      await encodeMetadata(canvas, meta, password);
      setMetadata(meta);

      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          setResultUrl(url);
          canvasRef.current = canvas;
        }
      }, "image/png");

      toast.success("Image edited with embedded metadata!");
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong editing the image.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!resultUrl) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = `authenai-edit-${Date.now()}.png`;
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
              Edit Image (Pic2Pic)
            </h1>
            <p className="text-muted-foreground mb-8">
              Upload an image, supply a prompt, and the site will apply a simple
              transformation plus embed secure metadata.
            </p>

            {/* Form */}
            <div className="glass-card rounded-2xl p-8 space-y-6 mb-8">
              <div className="space-y-2">
                <Label htmlFor="file" className="flex items-center gap-2 text-sm font-medium">
                  <ImageIcon className="w-4 h-4 text-primary" /> Source Image
                </Label>
                <Input
                  id="file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="rounded-xl bg-background/50"
                />
              </div>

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
                  <Type className="w-4 h-4 text-primary" /> Edit Prompt
                </Label>
                <Input
                  id="prompt"
                  placeholder="Make the sky purple and add stars..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="rounded-xl bg-background/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2 text-sm font-medium">
                  <Shield className="w-4 h-4 text-primary" /> Encryption Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Choose a passphrase"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-xl bg-background/50"
                />
                <p className="text-xs text-muted-foreground">
                  You will need the same password to verify or decrypt the metadata later.
                </p>
              </div>

              <Button
                onClick={handleEdit}
                disabled={loading}
                className="w-full gradient-bg text-primary-foreground rounded-xl h-12 font-medium hover-lift"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Editing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Edit Image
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
                    Edited Image with Metadata
                  </h2>

                  <div className="rounded-xl overflow-hidden soft-shadow">
                    <img
                      src={resultUrl}
                      alt="Edited AI image"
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

export default Edit;
