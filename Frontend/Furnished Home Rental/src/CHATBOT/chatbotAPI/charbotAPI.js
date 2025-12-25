import API from "../../utils/axios";
import { API_BASE_URL } from "../../../config/apiconfig";

export const sendMessageToBot = async (message) => {
  const res = await API.post(`${API_BASE_URL}/chatbot/message`, { message });

  return res.data;
};
