import makeRequest from "../../service/makeRequest";

export const mediaUplods = async ({ fileName, fileType, fileData }) => {
  try {
    const response = await makeRequest({
      method: "POST",
      url: "/message/upload",
      data: {
        fileName,
        fileData,
        fileType,
      },
    });
    if (response?.data?.success) {
      return response?.data;
    }
  } catch (error) {
    console.log(error);
  }
};
