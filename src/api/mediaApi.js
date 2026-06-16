/**
 * Media API — Core Service (qua API Gateway)
 * Upload ảnh/media lên Cloudinary, trả về { url, publicId }.
 */
import api from './client';

const MEDIA = '/api/media';

export const mediaApi = {
  /**
   * Upload 1 file lên Cloudinary.
   * @param {File} file
   * @param {string} [folder] - thư mục Cloudinary (vd 'astar-galaxy/products')
   * @returns {Promise<{url:string, publicId:string}>}
   */
  upload: async (file, folder) => {
    const formData = new FormData();
    formData.append('file', file);
    if (folder) formData.append('folder', folder);
    const res = await api.upload(`${MEDIA}/upload`, formData);
    return res?.data || res;
  },
};

export default mediaApi;
