import { getAllTickets, createTicket } from './api.js';

export async function renderTickets() {
  const list = document.querySelector('.ticket-items');
  list.innerHTML = '';

  try {
    const tickets = await getAllTickets()

    tickets.forEach((ticket) => {
      const li = document.createElement('li');
      const status = ticket.status ? 'Готово' : 'В работе';
      li.textContent = `${ticket.name} ${status}`;
      list.appendChild(li);
    });
  } catch (error) {
    console.error('Ошибка загрузки тикетов:', error);
    list.textContent = 'Ошибка загрузки тикетов';
  }
}

export function setupCreateForm() {
  const nameInput = document.querySelector('.ticket-name');
  const descInput = document.querySelector('.ticket-description');
  const btn = document.querySelector('.btn-create');

  btn.addEventListener('click', async () => {
    const name = nameInput.value.trim();
    const description = descInput.value.trim();

    if (!name) {
      alert('Введите краткое описание');
      return;
    }

    try {
      await createTicket(name, description);
      nameInput.value = '';
      descInput.value = '';
      await renderTickets();
    } catch (error) {
      console.error('Ошибка создания тикета:', error);
      alert('Не удалось создать заявку');
    }
  });
}