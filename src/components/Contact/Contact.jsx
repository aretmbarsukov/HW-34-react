import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { deleteContact } from '../../redux/operations';
import { selectIsLoading } from '../../redux/selectors';
import styles from './Contact.module.css';

export const Contact = ({ contact }) => {
  const dispatch = useDispatch();
  const isLoading = useSelector(selectIsLoading);

  return (
    <li className={styles.item}>
      <span>{contact.name}</span>
      <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>
        {contact.phone}
      </a>
      <button
        aria-label={`Видалити контакт ${contact.name}`}
        disabled={isLoading}
        onClick={() => dispatch(deleteContact(contact.id))}
        type="button"
      >
        Видалити
      </button>
    </li>
  );
};

Contact.propTypes = {
  contact: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    phone: PropTypes.string.isRequired,
  }).isRequired,
};
