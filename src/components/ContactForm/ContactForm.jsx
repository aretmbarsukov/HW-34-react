import { useDispatch, useSelector } from 'react-redux';
import { addContact } from '../../redux/operations';
import { selectContacts, selectIsLoading } from '../../redux/selectors';
import styles from './ContactForm.module.css';

// Escaped so the pattern stays valid under the `v` regex flag browsers use.
const PHONE_PATTERN = '\\+?[0-9 \\(\\)\\-]{5,20}';

export const ContactForm = () => {
  const dispatch = useDispatch();
  const contacts = useSelector(selectContacts);
  const isLoading = useSelector(selectIsLoading);

  const handleSubmit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get('name') ?? '').trim();
    const phone = String(formData.get('phone') ?? '').trim();

    if (!name || !phone) return;

    const nameExists = contacts.some(
      contact => contact.name.toLowerCase() === name.toLowerCase()
    );
    if (nameExists) {
      window.alert(`${name} вже є у контактах.`);
      return;
    }

    const result = await dispatch(addContact({ name, phone }));
    // Keep the typed values if the request failed so the user can retry.
    if (addContact.fulfilled.match(result)) form.reset();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.field}>
        Ім&apos;я
        <input autoComplete="name" maxLength={60} name="name" required />
      </label>
      <label className={styles.field}>
        Номер телефону
        <input
          autoComplete="tel"
          name="phone"
          pattern={PHONE_PATTERN}
          required
          title="Цифри, пробіли, дужки, дефіси, можна + на початку"
          type="tel"
        />
      </label>
      <button disabled={isLoading} type="submit">
        Додати контакт
      </button>
    </form>
  );
};
