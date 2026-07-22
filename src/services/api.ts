import axios from "axios";

// ATENÇÃO: NÃO ALTERAR ESTE ARQUIVO. 
// GARANTINDO O ENVIO EXATO DO PAYLOAD PARA O N8N.
const api = axios.create({
  baseURL: "https://supreme08.app.n8n.cloud",
});

export interface FiscalGPTResponse {
  output?: string;
  response?: string;
  message?: string;
}

export async function sendMessage(
  message: string,
  sessionId: string,
  file?: File
): Promise<FiscalGPTResponse> {

  const formData = new FormData();

  formData.append("message", message);
  formData.append("sessionId", sessionId);

  if (file) {
    formData.append("data", file);
  }

  const { data } = await api.post<FiscalGPTResponse>(
    "/webhook/fiscalgpt",
    formData
  );

  return data;
}
