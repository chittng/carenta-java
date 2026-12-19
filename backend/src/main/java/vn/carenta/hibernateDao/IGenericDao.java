package vn.carenta.hibernateDao;

public interface IGenericDao<Pk, E> {
    E create(E entity);

    E update(E entity);

    E getByPk(Pk id);
}
