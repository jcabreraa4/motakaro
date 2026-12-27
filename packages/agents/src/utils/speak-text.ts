// Eve Turns the Text Into a Recording
export async function speakText(baseUrl: string, token: string, text: string) {
  const response = await fetch(`${baseUrl}/eve/v1/speak/text`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ text })
  });
  if (!response.ok) throw new Error(`Speech failed with ${response.status}`);

  return await response.blob();
}
