const api = 'http://localhost:7070';

export function request(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open(method, api + path, true);
    xhr.setRequestHeader('Content-type', 'application/json');

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (xhr.responseText.trim() === '') {
          resolve(null);
        } else {
          try {
            const parsed = JSON.parse(xhr.responseText);
            resolve(parsed);
          } catch (error) {
            console.error('Ошибка парсинга JSON:', error);
            reject(error);
          }
        }
      } else {
        reject(new Error(`HTTP-ошибка: ${xhr.status}`));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Ошибка сети'));
    });

    xhr.send(data === null ? null : JSON.stringify(data));
  });
}

//получает список всех тикетов с сервера
export function getAllTickets() {
  return request('GET', '?method=allTickets');
}

//получает тикет по его ID
export function getTicketById(id) {
  return request('GET', `?method=ticketById&id=${id}`);
}

//создаёт нов тикет на сервере
export function createTicket(name, description, status = false) {
  const payload = { name, description, status };
  return request('POST', '?method=createTicket', payload);
}

//обновляет тикет по ID
export function updateTicketById(id, name, description, status) {
  const payload = { name, description, status };
  return request('POST', `?method=updateById&id=${id}`, payload);
}

//удаляет тикет по ID
export function deleteTicketById(id) {
  return request('GET', `?method=deleteById&id=${id}`);
}