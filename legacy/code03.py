import hashlib, hmac, secrets

# O'quv misoli: kalit tasodifiy yaratiladi. Real tizimda kalit kodda emas, KMS yoki maxfiy omborda saqlanadi.
key = secrets.token_bytes(32)
message = b"Lab_A3_Integrity_Payload"

print("SHA-256:", hashlib.sha256(message).hexdigest())

# Jo'natuvchi: xabar uchun HMAC tegini hisoblaydi
tag = hmac.new(key, message, hashlib.sha256).digest()

def verify(key: bytes, message: bytes, tag: bytes) -> bool:
    expected = hmac.new(key, message, hashlib.sha256).digest()
    # Doimiy vaqtli taqqoslash: vaqt bo'yicha yon kanal hujumlaridan himoya
    return hmac.compare_digest(expected, tag)

print("Asl xabar:       ", verify(key, message, tag))
print("O'zgargan xabar: ", verify(key, message + b"!", tag))
