interface Email {
  email: string;
  is_main: boolean;
}

interface Phone {
  phone: string;
  is_main: boolean;
}

export const getMainEmail = (emails: Email[] | string[] | undefined | null): string => {
  if (!emails || !Array.isArray(emails) || emails.length === 0) {
    return '';
  }
  
  if (typeof emails[0] === 'string') {
    return emails[0] as string;
  }
  
  const emailObjects = emails as Email[];
  
  const mainEmail = emailObjects.find(email => 
    email && typeof email === 'object' && email.is_main === true
  );
  
  if (mainEmail) {
    return mainEmail.email || '';
  }
  
  const firstEmail = emailObjects[0];
  if (firstEmail && typeof firstEmail === 'object' && firstEmail.email) {
    return firstEmail.email;
  }
  
  return '';
};

export const getMainPhone = (phones: Phone[] | string[] | undefined | null): string => {
  if (!phones || !Array.isArray(phones) || phones.length === 0) {
    return '';
  }
  
  if (typeof phones[0] === 'string') {
    return phones[0] as string;
  }
  
  const phoneObjects = phones as Phone[];
  
  const mainPhone = phoneObjects.find(phone => 
    phone && typeof phone === 'object' && phone.is_main === true
  );
  
  if (mainPhone) {
    return mainPhone.phone || '';
  }
  
  const firstPhone = phoneObjects[0];
  if (firstPhone && typeof firstPhone === 'object' && firstPhone.phone) {
    return firstPhone.phone;
  }
  
  return '';
};