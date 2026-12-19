package vn.carenta.hibernateDao;

import jakarta.persistence.EntityManager;
import org.springframework.data.jpa.repository.support.SimpleJpaRepository;
import org.springframework.transaction.annotation.Transactional;

@Transactional
public abstract class HibernateGenericDao<Pk, E> extends SimpleJpaRepository<E, Pk>
        implements IGenericDao<Pk, E> {

    private final EntityManager entityManager;

    protected HibernateGenericDao(Class<E> type, EntityManager entityManager) {
        super(type, entityManager);
        this.entityManager = entityManager;
    }

    protected EntityManager getEntityManager() {
        return entityManager;
    }

    @Override
    public E create(E entity) {
        entityManager.persist(entity);
        return entity;
    }

    @Override
    public E update(E entity) {
        return entityManager.merge(entity);
    }

    @Override
    public E getByPk(Pk id) {
        return super.findById(id).orElse(null);
    }
}
