# Статус сервера

`send_status.py` меряет загрузку процессора, память и аптайм и пишет их в `status.json` в гисте. Сайт читает этот файл, к самому серверу не подключается.

Нужен Python 3, библиотек нет. Переменные окружения:

- `GIST_ID`
- `GITHUB_TOKEN`, fine-grained, с правом на запись в Gists

```bash
python3 send_status.py --test   # показать цифры и ничего не отправлять
```

Запуск раз в 5 минут:

```
*/5 * * * * set -a; . $HOME/site-status/.env; set +a; python3 $HOME/site-status/send_status.py
```

Ссылка на гист прописывается в `js/config.js`, в `statusUrl`.
