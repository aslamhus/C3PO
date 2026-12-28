import axios from "axios";
import { BASE_PATH } from "../../../config";

export default function useDatabase() {
  const save = async (save_files) => {
    return axios.put(BASE_PATH + "backend/api/save/put.php", save_files);
  };

  const fetch = async () => {
    return await axios
      .request({
        method: "GET",
        url: BASE_PATH + "backend/api/save/get.php",
        responseType: "json",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
        },
      })
      .then((res) => {
        return res.data;
      });
  };

  return { save, fetch };
}
