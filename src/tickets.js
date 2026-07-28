import { getAllTickets, createTicket, updateTicketById, deleteTicketById, getTicketById } from './api.js';

let modal, modalTitle, modalName, modalDescription, ticketList;
let currentTicketId = null;

function closeModal() {
  if (modal) modal.classList.remove('active');
  currentTicketId = null;
}

export async function renderTickets() {
  try {
    const tickets = await getAllTickets();
    const list = document.getElementById('ticket-list');
      
    if (!tickets || tickets.length === 0) {
      list.innerHTML = '<li class="empty-state">Нет активных заявок. Создайте первую</li>';
      return;
    }
      
    let html = '';
    tickets.forEach((ticket) => {
      const statusClass = ticket.status ? 'status-done' : 'status-new';
      const statusText = ticket.status ? 'Готово' : 'В работе';

      let dateStr = 'Нет даты';

      if (ticket.created) {
        try {
          const dateObj = new Date(ticket.created);
          
          if (!isNaN(dateObj.getTime())) {
            dateStr = dateObj.toLocaleDateString('ru-RU', {
              day: 'numeric', 
              month: 'short', 
              year: 'numeric'
            });
          }
        } catch (e) {
          dateStr = 'Ошибка даты';
        }
      }

      const descHtml = ticket.description
      ? `<p class="ticket-desc">${ticket.description}</p>`
      : '';
        
      html += `
        <li class="ticket-item">
          <div class="ticket-info">
            <h4 class="ticket-name">${ticket.name}</h4>
            ${ticket.description}
          </div>
          <div class="ticket-meta">
            <span class="status-badge ${statusClass}">${statusText}</span>
            <span class="ticket-date">${dateStr}</span>
          </div>
          <div class="ticket-actions">
            <button type="button" class="btn-edit" onclick="openModal('${ticket.id}')">✎</button>
            <button type="button" class="btn-delete-item" onclick="deleteTicket('${ticket.id}')">✕</button>
          </div>
        </li>
      `;
    });
      
    list.innerHTML = html;
  } catch (error) {
     console.error('Ошибка загрузки тикетов:', error);
    ticketList.innerHTML = '<li class="error-state">Ошибка загрузки данных</li>';
  }
}

export function initApp() {
  modal = document.getElementById('ticket-modal');
  modalTitle = document.querySelector('.modal-title');
  modalName = document.getElementById('modal-name');
  modalDescription = document.getElementById('modal-description');
  ticketList = document.getElementById('ticket-list');
  
  const btnAdd = document.getElementById('btn-add-ticket');
  
  if (btnAdd) {
    btnAdd.addEventListener('click', () => openModal(null));
  }
  
  const modalCloseBtn = document.getElementById('modal-close');
  const modalCancelBtn = document.getElementById('modal-cancel');
      
  [modalCloseBtn, modalCancelBtn].forEach(btn => {
    if (btn) btn.addEventListener('click', closeModal);
  });
  
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    
    const form = document.getElementById('ticket-form');
    
    if (form) {
      form.addEventListener('submit', handleFormSubmit);
    }
    
    renderTickets();
  }
  
  window.openModal = async (id) => {
    currentTicketId = id;
    
    if (id) {
      try {
        const ticket = await getTicketById(id);
        modalTitle.textContent = 'Редактировать тикет';
        modalName.value = ticket.name;
        modalDescription.value = ticket.description || '';
      } catch (e) {
        console.error(e);
        alert('Не удалось загрузить данные тикета');
        return;
      }
    } else {
      modalTitle.textContent = 'Новый тикет';
      modalName.value = '';
       modalDescription.value = '';
    }
    
    if (modal) modal.classList.add('active');
  };
  
  window.deleteTicket = async (id) => {
    if (!confirm('Вы уверены, что хотите удалить эту заявку?')) return;
    
    try {
      await deleteTicketById(id);
      await renderTickets();
    } catch (error) {
      console.error('Ошибка удаления:', error);
      alert('Не удалось удалить тикет');
    }
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    
    const name = modalName.value.trim();
    
    if (!name) return alert('Введите краткое описание');
    
    const payload = {
      name,
      description: modalDescription.value.trim(),
      status: false
    };
    
    try {
      if (currentTicketId) {
        await updateTicketById(currentTicketId, payload.name, payload.description, payload.status);
      } else {
        await createTicket(payload.name, payload.description, payload.status);
      }
      
      closeModal();
      await renderTickets();
    } catch (error) {
      console.error('Ошибка сохранения:', error);
      alert('Не удалось сохранить тикет');
    }
  }
}