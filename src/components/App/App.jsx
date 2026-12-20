import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ContactForm } from '../ContactForm/ContactForm';
import { ContactList } from '../ContactList/ContactList';
import { Filter } from '../Filter/Filter';
import { fetchContacts } from '../../redux/operations';
import {
  selectError,
  selectIsLoading,
  selectVisibleContacts,
} from '../../redux/selectors';
import styles from './App.module.css';

export const App = () => {
  const dispatch = useDispatch();
  const contacts = useSelector(selectVisibleContacts);
  const isLoading = useSelector(selectIsLoading);
  const error = useSelector(selectError);

  useEffect(() => {
    dispatch(fetchContacts());
  }, [dispatch]);

  return (
    <main className={styles.page}>
      <h1>Книга контактів</h1>
      <section className={styles.section}>
        <h2>Додати контакт</h2>
        <ContactForm />
      </section>
      <section className={styles.section}>
        <h2>Контакти</h2>
        <Filter />
        {isLoading && (
          <p className={styles.status} role="status">
            Завантаження…
          </p>
        )}
        {error && (
          <div className={styles.error} role="alert">
            <span>{error}</span>
            <button
              disabled={isLoading}
              onClick={() => dispatch(fetchContacts())}
              type="button"
            >
              Спробувати ще
            </button>
          </div>
        )}
        <ContactList contacts={contacts} />
      </section>
    </main>
  );
};
