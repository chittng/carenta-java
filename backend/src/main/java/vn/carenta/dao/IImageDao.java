package vn.carenta.dao;

import vn.carenta.entity.UploadedImage;
import vn.carenta.hibernateDao.IGenericDao;

public interface IImageDao extends IGenericDao<String, UploadedImage> {

    UploadedImage findPublic(String id);
}
