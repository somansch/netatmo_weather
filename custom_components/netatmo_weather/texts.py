"""Words that are put together in code, so they cannot come from the translation files."""

from __future__ import annotations

from typing import Any

# The lines of the station list in the settings.
LABEL_WORDS: dict[str, dict[str, str]] = {
    "en": {
        "minutes": "{n} min ago",
        "hours": "{n} h ago",
        "days": "{n} days ago",
        "rain": "rain gauge",
        "wind": "wind gauge",
        "comma": ".",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "de": {
        "minutes": "vor {n} min",
        "hours": "vor {n} h",
        "days": "vor {n} Tagen",
        "rain": "Regenmesser",
        "wind": "Windmesser",
        "comma": ",",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "fr": {
        "minutes": "il y a {n} min",
        "hours": "il y a {n} h",
        "days": "il y a {n} jours",
        "rain": "pluviomètre",
        "wind": "anémomètre",
        "comma": ",",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "it": {
        "minutes": "{n} min fa",
        "hours": "{n} h fa",
        "days": "{n} giorni fa",
        "rain": "pluviometro",
        "wind": "anemometro",
        "comma": ",",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "es": {
        "minutes": "hace {n} min",
        "hours": "hace {n} h",
        "days": "hace {n} días",
        "rain": "pluviómetro",
        "wind": "anemómetro",
        "comma": ",",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "pt": {
        "minutes": "há {n} min",
        "hours": "há {n} h",
        "days": "há {n} dias",
        "rain": "pluviómetro",
        "wind": "anemómetro",
        "comma": ",",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "nl": {
        "minutes": "{n} min geleden",
        "hours": "{n} h geleden",
        "days": "{n} dagen geleden",
        "rain": "regenmeter",
        "wind": "windmeter",
        "comma": ",",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "sv": {
        "minutes": "för {n} min sedan",
        "hours": "för {n} h sedan",
        "days": "för {n} dagar sedan",
        "rain": "regnmätare",
        "wind": "vindmätare",
        "comma": ",",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "nb": {
        "minutes": "for {n} min siden",
        "hours": "for {n} h siden",
        "days": "for {n} dager siden",
        "rain": "regnmåler",
        "wind": "vindmåler",
        "comma": ",",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "pl": {
        "minutes": "{n} min temu",
        "hours": "{n} h temu",
        "days": "{n} dni temu",
        "rain": "deszczomierz",
        "wind": "wiatromierz",
        "comma": ",",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "cs": {
        "minutes": "před {n} min",
        "hours": "před {n} h",
        "days": "před {n} dny",
        "rain": "srážkoměr",
        "wind": "anemometr",
        "comma": ",",
        "unit_minutes": "min",
        "unit_km": "km",
    },
    "ru": {
        "minutes": "{n} мин назад",
        "hours": "{n} ч назад",
        "days": "{n} дн. назад",
        "rain": "дождемер",
        "wind": "анемометр",
        "comma": ",",
        "unit_minutes": "мин",
        "unit_km": "км",
    },
    "ja": {
        "minutes": "{n}分前",
        "hours": "{n}時間前",
        "days": "{n}日前",
        "rain": "雨量計",
        "wind": "風速計",
        "comma": ".",
        "unit_minutes": "分",
        "unit_km": "km",
    },
    "zh-Hans": {
        "minutes": "{n} 分钟前",
        "hours": "{n} 小时前",
        "days": "{n} 天前",
        "rain": "雨量计",
        "wind": "风速计",
        "comma": ".",
        "unit_minutes": "分钟",
        "unit_km": "km",
    },
    "zh-Hant": {
        "minutes": "{n} 分鐘前",
        "hours": "{n} 小時前",
        "days": "{n} 天前",
        "rain": "雨量計",
        "wind": "風速計",
        "comma": ".",
        "unit_minutes": "分鐘",
        "unit_km": "km",
    },
}

# The notification when Netatmo refuses a request as one too many: title, message.
RATE_LIMIT_TEXT: dict[str, tuple[str, str]] = {
    "en": (
        "Netatmo: too many requests",
        "Netatmo refused a request because too many were sent:\n\n{error}\n\nThe integration sent {count} requests in the last 60 minutes. It asks again after a pause and keeps the last values until then. Longer update intervals bring the number down: Settings → Devices & services → Netatmo Weather Station → Configure.",
    ),
    "de": (
        "Netatmo: zu viele Abfragen",
        "Netatmo hat eine Abfrage abgelehnt, weil zu viele gesendet wurden:\n\n{error}\n\nDie Integration hat in den letzten 60 Minuten {count} Abfragen gesendet. Nach einer Pause fragt sie wieder ab und behält bis dahin die letzten Werte. Längere Intervalle senken die Zahl: Einstellungen → Geräte & Dienste → Netatmo Weather Station → Konfigurieren.",
    ),
    "fr": (
        "Netatmo : trop de requêtes",
        "Netatmo a refusé une requête parce que trop de requêtes ont été envoyées :\n\n{error}\n\nL'intégration a envoyé {count} requêtes au cours des 60 dernières minutes. Elle réessaie après une pause et garde les dernières valeurs d'ici là. Des intervalles de mise à jour plus longs font baisser ce nombre : Paramètres → Appareils et services → Netatmo Weather Station → Configurer.",
    ),
    "it": (
        "Netatmo: troppe richieste",
        "Netatmo ha rifiutato una richiesta perché ne sono state inviate troppe:\n\n{error}\n\nL'integrazione ha inviato {count} richieste negli ultimi 60 minuti. Dopo una pausa ritenta e fino ad allora mantiene gli ultimi valori. Intervalli di aggiornamento più lunghi riducono il numero: Impostazioni → Dispositivi e servizi → Netatmo Weather Station → Configura.",
    ),
    "es": (
        "Netatmo: demasiadas solicitudes",
        "Netatmo rechazó una solicitud porque se enviaron demasiadas:\n\n{error}\n\nLa integración envió {count} solicitudes en los últimos 60 minutos. Tras una pausa lo vuelve a intentar y, hasta entonces, conserva los últimos valores. Unos intervalos de actualización más largos reducen el número: Configuración → Dispositivos y servicios → Netatmo Weather Station → Configurar.",
    ),
    "pt": (
        "Netatmo: demasiados pedidos",
        "A Netatmo recusou um pedido porque foram enviados demasiados:\n\n{error}\n\nA integração enviou {count} pedidos nos últimos 60 minutos. Após uma pausa volta a tentar e mantém os últimos valores até lá. Intervalos de atualização mais longos reduzem o número: Configuração → Dispositivos & serviços → Netatmo Weather Station → Configurar.",
    ),
    "nl": (
        "Netatmo: te veel verzoeken",
        "Netatmo heeft een verzoek geweigerd omdat er te veel zijn verstuurd:\n\n{error}\n\nDe integratie heeft in de afgelopen 60 minuten {count} verzoeken verstuurd. Na een pauze vraagt ze het opnieuw en tot dan houdt ze de laatste waarden aan. Langere update-intervallen verlagen het aantal: Instellingen → Apparaten en diensten → Netatmo Weather Station → Configureer.",
    ),
    "sv": (
        "Netatmo: för många förfrågningar",
        "Netatmo avvisade en förfrågan eftersom för många hade skickats:\n\n{error}\n\nIntegrationen har skickat {count} förfrågningar under de senaste 60 minuterna. Den frågar igen efter en paus och behåller de senaste värdena till dess. Längre uppdateringsintervall minskar antalet: Inställningar → Enheter och tjänster → Netatmo Weather Station → Konfigurera.",
    ),
    "nb": (
        "Netatmo: for mange forespørsler",
        "Netatmo avviste en forespørsel fordi det ble sendt for mange:\n\n{error}\n\nIntegrasjonen har sendt {count} forespørsler de siste 60 minuttene. Den spør igjen etter en pause og beholder de siste verdiene til da. Lengre oppdateringsintervaller reduserer antallet: Innstillinger → Enheter og tjenester → Netatmo Weather Station → Konfigurer.",
    ),
    "pl": (
        "Netatmo: za dużo żądań",
        "Netatmo odrzuciło żądanie, ponieważ wysłano ich za dużo:\n\n{error}\n\nLiczba żądań wysłanych przez integrację w ostatnich 60 minutach: {count}. Po przerwie integracja zapyta ponownie, a do tego czasu zachowuje ostatnie wartości. Dłuższe interwały aktualizacji zmniejszają tę liczbę: Ustawienia → Urządzenia oraz usługi → Netatmo Weather Station → Konfiguruj.",
    ),
    "cs": (
        "Netatmo: příliš mnoho požadavků",
        "Netatmo odmítlo požadavek, protože jich bylo odesláno příliš mnoho:\n\n{error}\n\nPočet požadavků odeslaných integrací za posledních 60 minut: {count}. Po přestávce se integrace zeptá znovu a do té doby ponechá poslední hodnoty. Delší intervaly aktualizace počet sníží: Nastavení → Zařízení a služby → Netatmo Weather Station → Nastavit.",
    ),
    "ru": (
        "Netatmo: слишком много запросов",
        "Netatmo отклонил запрос, потому что их было отправлено слишком много:\n\n{error}\n\nЗа последние 60 минут интеграция отправила запросов: {count}. После паузы она повторит запрос, а до тех пор сохраняет последние значения. Более длинные интервалы обновления уменьшают это число: Настройки → Устройства и службы → Netatmo Weather Station → Настроить.",
    ),
    "ja": (
        "Netatmo: リクエストが多すぎます",
        "送信数が多すぎるため、Netatmo がリクエストを拒否しました:\n\n{error}\n\n統合は直近 60 分間に {count} 件のリクエストを送りました。しばらく待ってから再度問い合わせ、それまでは最後の値を保持します。更新間隔を長くすると件数が減ります: 設定 → デバイスとサービス → Netatmo Weather Station → 設定。",
    ),
    "zh-Hans": (
        "Netatmo：请求过多",
        "由于发送的请求过多，Netatmo 拒绝了一次请求：\n\n{error}\n\n集成在过去 60 分钟内发送了 {count} 次请求。它会在暂停后再次查询，在此之前保留上次的数值。延长更新间隔可以减少请求次数：设置 → 设备与服务 → Netatmo Weather Station → 配置。",
    ),
    "zh-Hant": (
        "Netatmo：請求過多",
        "由於傳送的請求過多，Netatmo 拒絕了一次請求：\n\n{error}\n\n整合在過去 60 分鐘內傳送了 {count} 次請求。它會在暫停後再次查詢，在此之前保留上次的數值。拉長更新間隔可以減少請求次數：設定 → 裝置與服務 → Netatmo Weather Station → 設定。",
    ),
}


def for_language(table: dict[str, Any], language: str | None) -> Any:
    """Return the entry for a language, for its base language, or the English one."""
    code = language or "en"
    if code in table:
        return table[code]
    lower = code.lower()
    if lower.startswith("zh"):
        traditional = any(part in lower for part in ("hant", "tw", "hk", "mo"))
        return table.get("zh-Hant" if traditional else "zh-Hans", table["en"])
    return table.get(lower.split("-")[0], table["en"])
