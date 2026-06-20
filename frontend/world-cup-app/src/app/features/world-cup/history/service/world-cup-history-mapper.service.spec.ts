import { TestBed } from '@angular/core/testing';

import { WorldCupHistoryMapperService } from './world-cup-history-mapper.service';

describe('WorldCupHistoryMapperService', () => {
  let service: WorldCupHistoryMapperService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorldCupHistoryMapperService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
