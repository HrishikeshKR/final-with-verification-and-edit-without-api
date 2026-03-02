import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Shield, Eye, AlertCircle, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import {
  loadImageToCanvas,
  decodeMetadata,
  type ImageMetadata,
} from "@/lib/steganography";
import { toast } from "@/components/ui/sonner";

const Verify = () => {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [result, setResult] = useState<{
    metadata: ImageMetadata | null;
    valid: boolean;
    integrityStatus: "valid" | "tampered" | "corrupted" | "not_found";
    copiesVerified: number;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
    }
  };

  const handleVerify = async () => {
    if (!file) {
      toast.error("Please select an image file.");
      return;
    }
    if (!password) {
      toast.error("Please enter the password used for encryption.");
      return;
    }

    try {
      const canvas = await loadImageToCanvas(file);
      const decoded = await decodeMetadata(canvas, password);
      if (!decoded) {
        toast.error("Failed to read image or extract metadata.");
        setResult(null);
      } else {
        setResult(decoded);
        if (decoded.integrityStatus === "not_found") {
          toast.error(
            "No metadata found in this image. It may not be an AuthenAI image or the password is incorrect."
          );
        } else if (decoded.integrityStatus === "tampered") {
          toast.error(
            `⚠️ Image appears to have been tampered with! Only ${decoded.copiesVerified}/4 integrity copies verified.`
          );
        } else if (decoded.integrityStatus === "valid" && decoded.valid) {
          toast.success(
            `✅ Image verified! All ${decoded.copiesVerified} integrity copies match. Metadata is authentic.`
          );
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to read or decrypt metadata.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-28 pb-16 px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            Verify Image Metadata
          </h1>
          <p className="text-muted-foreground mb-8">
            Upload an image generated with AuthenAI. This will decrypt and verify
            the hidden metadata, and detect if the image has been tampered with or altered.
          </p>

          <div className="glass-card rounded-2xl p-8 space-y-6 mb-8">
            <div className="space-y-2">
              <Label
                htmlFor="file"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <FileText className="w-4 h-4 text-primary" /> Image File
              </Label>
              <Input
                id="file"
                type="file"
                accept="image/png"
                onChange={handleFileChange}
                className="rounded-xl bg-background/50"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <Shield className="w-4 h-4 text-primary" /> Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-xl bg-background/50"
              />
              <p className="text-xs text-muted-foreground">
                Enter the exact password used when generating the image.
              </p>
            </div>

            <Button
              onClick={handleVerify}
              className="w-full gradient-bg text-primary-foreground rounded-xl h-12 font-medium hover-lift"
            >
              <Eye className="w-4 h-4" />
              Verify Metadata
            </Button>
          </div>

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-2xl p-8 space-y-6"
            >
              {/* Status Card */}
              <div
                className={`flex items-center gap-4 p-4 rounded-lg border-2 ${
                  result.integrityStatus === "valid"
                    ? "border-green-500/30 bg-green-500/10"
                    : result.integrityStatus === "not_found"
                      ? "border-gray-500/30 bg-gray-500/10"
                      : "border-red-500/30 bg-red-500/10"
                }`}
              >
                <div
                  className={`${
                    result.integrityStatus === "valid"
                      ? "text-green-500"
                      : result.integrityStatus === "not_found"
                        ? "text-gray-500"
                        : "text-red-500"
                  }`}
                >
                  {result.integrityStatus === "valid" ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : result.integrityStatus === "not_found" ? (
                    <XCircle className="w-6 h-6" />
                  ) : (
                    <AlertCircle className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">
                    {result.integrityStatus === "valid"
                      ? "✅ Image Verified"
                      : result.integrityStatus === "not_found"
                        ? "❌ No Metadata Found"
                        : "⚠️ Image Tampered"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {result.integrityStatus === "valid"
                      ? "All integrity copies verified. The image and metadata are authentic."
                      : result.integrityStatus === "not_found"
                        ? "This image does not contain AuthenAI metadata or the password is incorrect."
                        : `Only ${result.copiesVerified}/4 redundant copies verified. The image or metadata may have been modified.`}
                  </p>
                </div>
              </div>

              {/* Metadata Display */}
              {result.metadata && (
                <div className="space-y-3">
                  <h2 className="font-semibold text-lg text-foreground">
                    Decoded Metadata
                  </h2>
                  <div className="bg-background/20 rounded-lg p-4 space-y-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">User:</span>
                      <p className="font-medium text-foreground">
                        {result.metadata.userName}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">AI Model:</span>
                      <p className="font-medium text-foreground">
                        {result.metadata.aiModel}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Prompt:</span>
                      <p className="font-medium text-foreground">
                        {result.metadata.prompt}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Generated:</span>
                      <p className="font-medium text-foreground">
                        {new Date(result.metadata.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Integrity Report */}
              <div className="bg-background/20 rounded-lg p-4">
                <h3 className="font-semibold text-sm text-foreground mb-2">
                  Integrity Report
                </h3>
                <p className="text-xs text-muted-foreground">
                  <strong>Redundant Copies Verified:</strong> {result.copiesVerified}
                  /4
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  <strong>Status:</strong>{" "}
                  <span
                    className={`font-medium ${
                      result.integrityStatus === "valid"
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {result.integrityStatus.toUpperCase()}
                  </span>
                </p>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Verify;
