package vn.carenta.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import vn.carenta.dao.IImageDao;
import vn.carenta.entity.UploadedImage;
import vn.carenta.hibernateDao.HibernateGenericDao;

@Repository
public class ImageDaoImpl extends HibernateGenericDao<String, UploadedImage> implements IImageDao {

    public ImageDaoImpl(EntityManager entityManager) {
        super(UploadedImage.class, entityManager);
    }

    @Override
    public UploadedImage findPublic(String id) {
        return getEntityManager().createQuery(
                        "SELECT i FROM UploadedImage i WHERE i.id = :id AND i.confidential = false", UploadedImage.class)
                .setParameter("id", id)
                .getSingleResultOrNull();
    }
}
