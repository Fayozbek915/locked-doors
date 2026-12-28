/** Server bilan REST aloqa. Xato bo'lsa, o'zbekcha matnli Error tashlaydi. */
export async function api(path, body) {
  let res;
  try {
    res = await fetch(`/api/${path}`, body === undefined ? {} : {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Serverga ulanib bo'lmadi. Internet yoki Wi-Fi aloqasini tekshiring.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? 'Xatolik yuz berdi.'), { status: res.status });
  return data;
}
