const VDOCIPHER_API = "https://dev.vdocipher.com/api";

const API_SECRET: string = (() => {
  const secret = process.env.VDOCIPHER_API_SECRET;
  if (!secret) {
    throw new Error("VDOCIPHER_API_SECRET environment variable is not set");
  }
  return secret;
})();

export type OtpResult = {
  otp: string;
  playbackInfo: string;
};

/**
 * A single line of dynamic watermark that floats over the video.
 * VdoCipher renders each entry via its "annotate" feature.
 */
type Annotation = {
  type: "rtext";
  text: string;
  alpha: string; // opacity, "0.00" - "1.00"
  color: string; // hex like "0xFFFFFF"
  size: string; // font size in px
  interval: string; // how often (ms) it jumps to a new position
};

/**
 * Requests a one-time playback OTP for a VdoCipher video, with a dynamic
 * watermark (the viewer's email + id) burned over the playback so any
 * screen-recorded leak is traceable back to the account.
 */
export async function requestVideoOtp(
  vdoId: string,
  watermark: { email: string; userId: string },
): Promise<OtpResult> {
  const annotations: Annotation[] = [
    {
      type: "rtext",
      text: watermark.email,
      alpha: "0.60",
      color: "0xFFFFFF",
      size: "15",
      interval: "5000",
    },
  ];

  const response = await fetch(`${VDOCIPHER_API}/videos/${vdoId}/otp`, {
    method: "POST",
    headers: {
      Authorization: `Apisecret ${API_SECRET}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      ttl: 300, // OTP is valid for 5 minutes
      annotate: JSON.stringify(annotations),
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `VdoCipher OTP request failed (${response.status}): ${detail}`,
    );
  }

  const data = (await response.json()) as Partial<OtpResult>;
  if (!data.otp || !data.playbackInfo) {
    throw new Error("VdoCipher OTP response missing otp/playbackInfo");
  }

  return { otp: data.otp, playbackInfo: data.playbackInfo };
}
