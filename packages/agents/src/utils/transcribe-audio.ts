// Eve Turns the Recording Into Text
export async function transcribeAudio(baseUrl: string, token: string, audio: Blob) {
  const response = await fetch(`${baseUrl}/eve/v1/transcribe/audio`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': audio.type },
    body: audio
  });
  if (!response.ok) throw new Error(`Transcription failed with ${response.status}`);

  const { text } = (await response.json()) as { text: string };
  return text;
}
